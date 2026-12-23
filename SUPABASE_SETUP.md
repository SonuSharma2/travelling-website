# Supabase Setup & Configuration Guide

This travel journal is configured with a hybrid storage architecture:
1. **Local Mode (Active by default)**: Runs immediately with SQLite (`dev.db`) and Prisma for fast zero-configuration local development.
2. **Supabase Cloud Mode**: Seamlessly connect your Supabase project for persistent cloud storage, PostgreSQL database, and media uploads.

---

## 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Note your **Project URL** and **Anon Key** from `Project Settings > API`.
3. Note your **Database Connection String** from `Project Settings > Database`.

---

## 2. Run Database Migrations
1. Open your Supabase Dashboard and navigate to the **SQL Editor**.
2. Open the file `supabase/schema.sql` located in this project repository.
3. Paste the entire SQL script and click **Run**.
   - This creates the `journeys`, `media`, `diary_entries`, and `timeline_events` tables.
   - It also enables Row Level Security (RLS) with public reading and authenticated admin writes.

---

## 3. Create Storage Bucket for Media
1. In the Supabase Dashboard, go to **Storage > New Bucket**.
2. Name the bucket `journal-media`.
3. Check the box **Public Bucket** so your images and videos can be rendered in the journal.
4. Click **Save**.

---

## 4. Update Environment Variables
In your `.env` file, add your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL="https://your-project-id.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

If you wish to point Prisma directly to your Supabase PostgreSQL database:
```bash
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres?pgbouncer=true"
```
And run:
```bash
npx prisma db push
```

---

## 5. Security & Row Level Security (RLS)
The database schema includes strict RLS policies:
- **Public visitors**: Can only query rows where `published = true`.
- **Administrators**: Have full CRUD access when authenticated.
- **Service Role Key**: Keep private; never commit to Git or expose to frontend client code.
