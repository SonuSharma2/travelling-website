// Sets the admin password from ADMIN_PASSWORD. Touches nothing else in the database.
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error('Set ADMIN_PASSWORD (at least 12 characters) in .env first');
  }
  await prisma.user.update({
    where: { email: 'admin@traveljournal.com' },
    data: { password: await bcrypt.hash(password, 12) },
  });
  console.log('Admin password updated');
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
