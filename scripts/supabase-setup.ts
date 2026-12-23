// One-time move from prisma/dev.db to Supabase. Run with: npm run supabase:setup
// Safe to run again: it never overwrites journeys that are already in Supabase.
import { existsSync } from 'fs';
import { readFile } from 'fs/promises';
import { randomUUID } from 'crypto';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';
import { IMAGE_TYPES, MAX_UPLOAD_BYTES } from '../lib/media';

const BUCKET = 'journal-media';
const SQLITE = 'prisma/dev.db';
const BOOLEANS = new Set(['published', 'isFeatured', 'floatingFeatured']);
const DATES = new Set(['createdAt', 'updatedAt', 'travelDate', 'takenAt', 'entryDate', 'eventDate']);

type Row = Record<string, unknown>;

const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) throw new Error('Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env first');

const prisma = new PrismaClient({ datasourceUrl: process.env.DIRECT_URL });
const { storage } = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

async function prepareBucket() {
  const options = { public: true, fileSizeLimit: MAX_UPLOAD_BYTES, allowedMimeTypes: Object.keys(IMAGE_TYPES) };
  const { data: buckets, error: listError } = await storage.listBuckets();
  if (listError) throw listError;

  const exists = buckets.some((b) => b.name === BUCKET);
  const { error } = exists ? await storage.updateBucket(BUCKET, options) : await storage.createBucket(BUCKET, options);
  if (error) throw error;
  console.log(`Photo storage ${exists ? 'updated' : 'created'}`);
}

/** Uploads any photo saved under public/uploads and returns its new address. */
const moved = new Map<string, string>();
async function moveUpload(url: string) {
  const known = moved.get(url);
  if (known) return known;

  const file = path.join('public', 'uploads', path.basename(url));
  const ext = path.extname(file).slice(1).toLowerCase();
  const type = Object.keys(IMAGE_TYPES).find((t) => IMAGE_TYPES[t] === ext);
  if (!type || !existsSync(file)) throw new Error(`Cannot move ${url}: ${type ? 'file is missing' : 'unsupported type'}`);

  const target = `photos/${randomUUID()}.${ext}`;
  const { error } = await storage.from(BUCKET).upload(target, await readFile(file), { contentType: type });
  if (error) throw error;

  const { publicUrl } = storage.from(BUCKET).getPublicUrl(target).data;
  moved.set(url, publicUrl);
  return publicUrl;
}

async function readTable(db: DatabaseSync, table: string) {
  const rows = db.prepare(`SELECT * FROM "${table}"`).all() as Row[];
  return Promise.all(
    rows.map(async (row) => {
      const out: Row = {};
      for (const [key, value] of Object.entries(row)) {
        if (value !== null && BOOLEANS.has(key)) out[key] = Boolean(value);
        else if (value !== null && DATES.has(key)) out[key] = new Date(value as number | string);
        else if (typeof value === 'string' && value.startsWith('/uploads/')) out[key] = await moveUpload(value);
        else out[key] = value;
      }
      return out;
    })
  );
}

async function moveData() {
  const [users, journeys] = await Promise.all([prisma.user.count(), prisma.journey.count()]);
  if (users > 0 || journeys > 0) {
    console.log(`Supabase already has ${journeys} journeys, so nothing was copied`);
    return;
  }
  if (!existsSync(SQLITE)) throw new Error(`${SQLITE} is missing, so there is nothing to copy`);

  const db = new DatabaseSync(SQLITE, { readOnly: true });
  // Parents before children
  const tables = ['User', 'Country', 'Destination', 'Journey', 'Photo', 'DiaryEntry', 'TimelineEvent'] as const;
  const data = new Map<string, Row[]>();
  for (const table of tables) data.set(table, await readTable(db, table));
  db.close();

  // All or nothing, so a failure never leaves half a journal behind
  await prisma.$transaction([
    prisma.user.createMany({ data: data.get('User') as never }),
    prisma.country.createMany({ data: data.get('Country') as never }),
    prisma.destination.createMany({ data: data.get('Destination') as never }),
    prisma.journey.createMany({ data: data.get('Journey') as never }),
    prisma.photo.createMany({ data: data.get('Photo') as never }),
    prisma.diaryEntry.createMany({ data: data.get('DiaryEntry') as never }),
    prisma.timelineEvent.createMany({ data: data.get('TimelineEvent') as never }),
  ]);
  for (const table of tables) console.log(`Copied ${table}: ${data.get(table)!.length}`);
  if (moved.size > 0) console.log(`Moved ${moved.size} uploaded photos`);
}

prepareBucket()
  .then(moveData)
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
