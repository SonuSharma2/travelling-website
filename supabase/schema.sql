-- ==============================================================================
-- PERSONAL TRAVEL JOURNAL — SUPABASE DATABASE SCHEMA & RLS POLICIES
-- ==============================================================================
-- This SQL script creates the full production schema for Supabase:
-- - Tables: journeys, media, diary_entries, timeline_events
-- - Storage buckets: 'journal-media'
-- - Row Level Security (RLS) policies for public reading & admin writing
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Journeys Table
CREATE TABLE IF NOT EXISTS public.journeys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    destination TEXT NOT NULL,
    country_name TEXT NOT NULL DEFAULT 'Nepal',
    start_date DATE NOT NULL,
    end_date DATE,
    travel_date DATE NOT NULL,
    days_count INTEGER NOT NULL DEFAULT 3,
    cover_media TEXT NOT NULL,
    video_url TEXT,
    description TEXT NOT NULL,
    story TEXT NOT NULL,
    tags TEXT[] DEFAULT ARRAY['Mountains', 'Nature'],
    published BOOLEAN NOT NULL DEFAULT true,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    floating_featured BOOLEAN NOT NULL DEFAULT true,
    floating_position JSONB DEFAULT '{"x": 10, "y": 20, "rotation": -3}'::jsonb,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Media Table (Photographs & Videos)
CREATE TABLE IF NOT EXISTS public.media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journey_id UUID NOT NULL REFERENCES public.journeys(id) ON DELETE CASCADE,
    media_type TEXT NOT NULL DEFAULT 'photo' CHECK (media_type IN ('photo', 'video')),
    media_url TEXT NOT NULL,
    thumbnail_url TEXT,
    caption TEXT,
    description TEXT,
    location TEXT,
    aspect_ratio TEXT DEFAULT '3/2',
    category TEXT DEFAULT 'Landscape',
    display_order INTEGER NOT NULL DEFAULT 0,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    floating_position JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Diary Entries Table
CREATE TABLE IF NOT EXISTS public.diary_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journey_id UUID NOT NULL REFERENCES public.journeys(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    entry_date DATE,
    location TEXT,
    image_url TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Timeline Events Table
CREATE TABLE IF NOT EXISTS public.timeline_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journey_id UUID NOT NULL REFERENCES public.journeys(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    event_date DATE,
    location TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.journeys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diary_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;

-- Public can read published journeys
CREATE POLICY "Public can view published journeys" 
ON public.journeys FOR SELECT 
USING (published = true OR auth.role() = 'authenticated');

-- Authenticated users (admin) have full CRUD on journeys
CREATE POLICY "Admin can perform full access on journeys" 
ON public.journeys FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Public can view media belonging to published journeys
CREATE POLICY "Public can view media of published journeys" 
ON public.media FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.journeys 
        WHERE public.journeys.id = public.media.journey_id 
        AND (public.journeys.published = true OR auth.role() = 'authenticated')
    )
);

-- Admin full access on media
CREATE POLICY "Admin can perform full access on media" 
ON public.media FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Public can view diary entries of published journeys
CREATE POLICY "Public can view diary entries of published journeys" 
ON public.diary_entries FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.journeys 
        WHERE public.journeys.id = public.diary_entries.journey_id 
        AND (public.journeys.published = true OR auth.role() = 'authenticated')
    )
);

-- Admin full access on diary entries
CREATE POLICY "Admin can perform full access on diary entries" 
ON public.diary_entries FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Public can view timeline events
CREATE POLICY "Public can view timeline events" 
ON public.timeline_events FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.journeys 
        WHERE public.journeys.id = public.timeline_events.journey_id 
        AND (public.journeys.published = true OR auth.role() = 'authenticated')
    )
);

-- Admin full access on timeline events
CREATE POLICY "Admin can perform full access on timeline events" 
ON public.timeline_events FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- ==============================================================================
-- STORAGE BUCKETS SETUP
-- ==============================================================================
-- Run in Supabase SQL Editor:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('journal-media', 'journal-media', true);
-- CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'journal-media');
-- CREATE POLICY "Admin Upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'journal-media');
