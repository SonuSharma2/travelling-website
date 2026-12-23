'use server';

import prisma from '@/lib/prisma';
import { createAdminSession, deleteAdminSession } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export async function loginAdmin(email: string, pass: string) {
  const invalid = { success: false, error: 'Invalid administrator credentials' };
  if (typeof email !== 'string' || typeof pass !== 'string') return invalid;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(pass, user.password))) return invalid;

  await createAdminSession(user);
  return { success: true, error: null };
}

export async function logoutAdmin() {
  await deleteAdminSession();
  return { success: true };
}
