import 'server-only';
import { createClient } from '@supabase/supabase-js';

export const MEDIA_BUCKET = 'journal-media';

/** Full-access storage client. The secret key must never reach the browser. */
export function getStorage() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set');

  return createClient(url, key, { auth: { persistSession: false } }).storage.from(MEDIA_BUCKET);
}
