'use server';

import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import type { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';

export interface DiaryEntryInput {
  title: string;
  content: string;
  location?: string;
  entryDate?: string;
  imageUrl?: string;
}

export interface TimelineEventInput {
  title: string;
  eventDate?: string;
  description?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
}

export interface MediaPhotoInput {
  imageUrl: string;
  videoUrl?: string;
  mediaType?: string;
  caption?: string;
  location?: string;
  isFeatured?: boolean;
}

export interface JourneyFormData {
  title: string;
  slug: string;
  countryName: string;
  cityName: string;
  latitude: number;
  longitude: number;
  travelDate: string;
  daysCount: number;
  coverImage: string;
  videoUrl?: string;
  excerpt: string;
  story: string;
  tagList?: string;
  published: boolean;
  floatingFeatured?: boolean;
  floatingRotation?: number;
  diaryEntries?: DiaryEntryInput[];
  timelineEvents?: TimelineEventInput[];
  photos?: MediaPhotoInput[];
}

const diaryRows = (entries: DiaryEntryInput[]) =>
  entries.map((d, idx) => ({
  title: d.title,
  content: d.content,
  location: d.location,
  imageUrl: d.imageUrl,
  entryDate: d.entryDate ? new Date(d.entryDate) : null,
  displayOrder: idx + 1,
}));

const timelineRows = (events: TimelineEventInput[]) =>
  events.map((t, idx) => ({
  title: t.title,
  description: t.description,
    eventDate: t.eventDate ? new Date(t.eventDate) : null,
  location: t.location,
  latitude: t.latitude ? Number(t.latitude) : null,
  longitude: t.longitude ? Number(t.longitude) : null,
  displayOrder: idx + 1,
}));

export async function createJourney(data: JourneyFormData) {
  await requireAdmin();

  // Check or create Country
  let country = await prisma.country.findUnique({
    where: { slug: data.countryName.toLowerCase().replace(/\s+/g, '-') },
  });

  if (!country) {
    country = await prisma.country.create({
      data: {
        name: data.countryName,
        slug: data.countryName.toLowerCase().replace(/\s+/g, '-'),
      },
    });
  }

  // Create Journey with relations
  const journey = await prisma.journey.create({
    data: {
      title: data.title,
      slug: data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      countryName: data.countryName,
      cityName: data.cityName,
      latitude: Number(data.latitude) || 0,
      longitude: Number(data.longitude) || 0,
      travelDate: new Date(data.travelDate),
      daysCount: Number(data.daysCount) || 1,
      coverImage: data.coverImage,
      videoUrl: data.videoUrl || null,
      excerpt: data.excerpt,
      story: data.story,
      tagList: data.tagList || 'Mountains, Nature',
      published: Boolean(data.published),
      floatingFeatured: data.floatingFeatured ?? true,
      floatingRotation: data.floatingRotation ?? 0,
      countryId: country.id,
      diaryEntries: data.diaryEntries && data.diaryEntries.length > 0
        ? {
            create: diaryRows(data.diaryEntries),
          }
        : undefined,
      timelineEvents: data.timelineEvents && data.timelineEvents.length > 0
        ? {
            create: timelineRows(data.timelineEvents),
          }
        : undefined,
      photos: data.photos && data.photos.length > 0
        ? {
            create: data.photos.map((p, idx) => ({
              imageUrl: p.imageUrl,
              videoUrl: p.videoUrl || null,
              mediaType: p.mediaType || (p.videoUrl ? 'video' : 'photo'),
              caption: p.caption,
              location: p.location,
              displayOrder: idx + 1,
              isFeatured: Boolean(p.isFeatured),
            })),
          }
        : undefined,
    },
  });

  revalidatePath('/');
  revalidatePath('/journeys');
  revalidatePath('/map');
  revalidatePath(`/journeys/${journey.slug}`);
  revalidatePath('/admin');
  revalidatePath('/admin/journeys');

  return { success: true, journey };
}

export async function updateJourney(id: string, data: Partial<JourneyFormData>) {
  await requireAdmin();

  const updateData: Prisma.JourneyUpdateInput = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.slug !== undefined) updateData.slug = data.slug;
  if (data.countryName !== undefined) updateData.countryName = data.countryName;
  if (data.cityName !== undefined) updateData.cityName = data.cityName;
  if (data.latitude !== undefined) updateData.latitude = Number(data.latitude);
  if (data.longitude !== undefined) updateData.longitude = Number(data.longitude);
  if (data.travelDate !== undefined) updateData.travelDate = new Date(data.travelDate);
  if (data.daysCount !== undefined) updateData.daysCount = Number(data.daysCount);
  if (data.coverImage !== undefined) updateData.coverImage = data.coverImage;
  if (data.videoUrl !== undefined) updateData.videoUrl = data.videoUrl;
  if (data.excerpt !== undefined) updateData.excerpt = data.excerpt;
  if (data.story !== undefined) updateData.story = data.story;
  if (data.tagList !== undefined) updateData.tagList = data.tagList;
  if (data.published !== undefined) updateData.published = Boolean(data.published);
  if (data.floatingFeatured !== undefined) updateData.floatingFeatured = Boolean(data.floatingFeatured);
  if (data.floatingRotation !== undefined) updateData.floatingRotation = Number(data.floatingRotation);
  // The form sends the complete lists, so they replace what was stored
  if (data.diaryEntries) updateData.diaryEntries = { deleteMany: {}, create: diaryRows(data.diaryEntries) };
  if (data.timelineEvents) updateData.timelineEvents = { deleteMany: {}, create: timelineRows(data.timelineEvents) };

  const journey = await prisma.journey.update({
    where: { id },
    data: updateData,
  });

  revalidatePath('/');
  revalidatePath('/journeys');
  revalidatePath('/map');
  revalidatePath(`/journeys/${journey.slug}`);
  revalidatePath('/admin');
  revalidatePath('/admin/journeys');

  return { success: true, journey };
}

export async function deleteJourney(id: string) {
  await requireAdmin();

  await prisma.journey.delete({
    where: { id },
  });

  revalidatePath('/');
  revalidatePath('/journeys');
  revalidatePath('/map');
  revalidatePath('/admin');
  revalidatePath('/admin/journeys');

  return { success: true };
}

export async function duplicateJourney(id: string) {
  await requireAdmin();

  const original = await prisma.journey.findUnique({
    where: { id },
    include: { photos: true, diaryEntries: true, timelineEvents: true },
  });

  if (!original) throw new Error('Journey not found');

  // Everything is copied except identity, timestamps and published state
  const { id: _id, createdAt: _c, updatedAt: _u, photos, diaryEntries, timelineEvents, ...fields } = original;
  const copyChild = <T extends { id: string; journeyId: string; createdAt: Date }>(row: T) => {
    const { id: _rowId, journeyId: _journeyId, createdAt: _createdAt, ...rest } = row;
    return rest;
  };

  const copy = await prisma.journey.create({
    data: {
      ...fields,
      title: `${original.title} (Copy)`,
      slug: `${original.slug}-copy-${Date.now().toString(36)}`,
      published: false,
      photos: { create: photos.map(copyChild) },
      diaryEntries: { create: diaryEntries.map(copyChild) },
      timelineEvents: { create: timelineEvents.map(copyChild) },
    },
  });

  revalidatePath('/admin');
  revalidatePath('/admin/journeys');

  return { success: true, journey: copy };
}

export async function togglePublishJourney(id: string, currentStatus: boolean) {
  await requireAdmin();

  const journey = await prisma.journey.update({
    where: { id },
    data: { published: !currentStatus },
  });

  revalidatePath('/');
  revalidatePath('/journeys');
  revalidatePath('/map');
  revalidatePath(`/journeys/${journey.slug}`);
  revalidatePath('/admin');
  revalidatePath('/admin/journeys');

  return { success: true, journey };
}
