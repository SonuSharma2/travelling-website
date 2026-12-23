import type { Metadata } from 'next';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import JourneyMap from '@/components/map/JourneyMap';
import { PLACES, formatDay } from '@/lib/places';

export const metadata: Metadata = {
  title: 'Map — Sonu Sharma',
  description: 'Every journey through Nepal on one map, in the order they were travelled.',
};

export const revalidate = 0;

export default async function MapPage() {
  const journeys = await prisma.journey.findMany({
    where: { published: true },
    orderBy: { travelDate: 'asc' },
  });

  if (journeys.length === 0) {
    return (
      <div className="min-h-[70vh] px-5 sm:px-8 pt-32 bg-[#1C4E9C] text-white">
        <h1 className="font-poster text-5xl">Nothing on the map yet</h1>
        <Link href="/" className="mt-8 flag-button">
          Back to the start
        </Link>
      </div>
    );
  }

  return (
    <JourneyMap
      stops={journeys.map((j) => ({
        slug: j.slug,
        name: PLACES[j.slug]?.name ?? j.cityName,
        title: j.title,
        excerpt: j.excerpt,
        image: j.coverImage,
        when: formatDay(j.travelDate, { month: 'long', year: 'numeric' }),
        days: j.daysCount,
        elevation: PLACES[j.slug]?.elevation ?? null,
        latitude: j.latitude,
        longitude: j.longitude,
      }))}
    />
  );
}
