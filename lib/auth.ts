import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

const ADMIN_COOKIE_NAME = 'travel_admin_session';
const SESSION_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET must be set to a random value of at least 32 characters');
  }
  return secret;
}

// The password hash is part of the signed data, so changing the password ends every session.
function sign(userId: string, expiresAt: string, passwordHash: string) {
  return createHmac('sha256', getSecret())
    .update(`${userId}.${expiresAt}.${passwordHash}`)
    .digest();
}

export async function createAdminSession(user: { id: string; password: string }) {
  const expiresAt = String(Date.now() + SESSION_SECONDS * 1000);
  const signature = sign(user.id, expiresAt, user.password).toString('base64url');

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, `${user.id}.${expiresAt}.${signature}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_SECONDS,
    path: '/',
  });
}

export async function deleteAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const parts = cookieStore.get(ADMIN_COOKIE_NAME)?.value.split('.');
  if (parts?.length !== 3) return null;

  const [userId, expiresAt, signature] = parts;
  if (!(Number(expiresAt) > Date.now())) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, avatar: true, password: true },
  });
  if (!user) return null;

  const { password, ...session } = user;
  const expected = sign(userId, expiresAt, password);
  const actual = Buffer.from(signature, 'base64url');
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

  return session;
}

/** Server Actions are reachable by direct POST, so each one must call this itself. */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) throw new Error('Unauthorized');
  return session;
}
