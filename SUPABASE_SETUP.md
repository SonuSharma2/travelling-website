# Supabase setup

The site keeps its data in a Supabase Postgres database and its uploaded photos in Supabase Storage.

## Connect a project

1. Create a project at [supabase.com](https://supabase.com) and save the database password.
2. Copy the four values shown in `.env.example` into `.env`:
   - **Connect** (top of the dashboard): the *Transaction pooler* string is `DATABASE_URL` (add `?pgbouncer=true`),
     the *Session pooler* string is `DIRECT_URL`. If the password has symbols such as `@` or `#`, URL-encode them.
   - **Settings > API Keys**: the project URL is `SUPABASE_URL`, a secret key (`sb_secret_...`) is `SUPABASE_SECRET_KEY`.
3. Run `npm run supabase:setup`. It creates the tables and photo bucket, then copies `prisma/dev.db` across.
   Running it again never overwrites journeys that are already there.

## Deploy

Add `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `SESSION_SECRET` in
Vercel > Settings > Environment Variables, then redeploy.

## Changing the tables

Edit `prisma/schema.prisma`, run `npx prisma migrate dev --name what-changed`, and commit the new migration.

**Every new table needs `ALTER TABLE "Name" ENABLE ROW LEVEL SECURITY;` in its migration.** Supabase publishes the
`public` schema through a web API, and without that line anyone holding the project's publishable key could read it.
The site isn't affected, because it connects as the owner of the tables.
