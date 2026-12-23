import type { Metadata } from 'next';
import prisma from '@/lib/prisma';
import JourneyIndex from '@/components/journey/JourneyIndex';
import { PLACES, formatDay, formatElevation } from '@/lib/places';

export const metadata: Metadata = {
  title: 'Journeys — Sonu Sharma',
  description: 'Every journey in the journal, with photographs, films and diary entries.',
};

export const revalidate = 0;

export default async function JourneysPage() {
  const journeys = await prisma.journey.findMany({
    where: { published: true },
    orderBy: { travelDate: 'desc' },
  });

  return (
    <div className="bg-[#F8F5EC] text-[#0B1E3A]">
      <JourneyIndex
        journeys={journeys.map((j) => {
          const place = PLACES[j.slug];
          const month = formatDay(j.travelDate, { month: 'short', year: 'numeric' });
          return {
            slug: j.slug,
            image: j.coverImage,
            place: place?.name ?? j.cityName,
            nepali: place?.nepali,
            title: j.title,
            text: j.excerpt,
            facts: `${place?.name ?? j.cityName}, ${place ? formatElevation(place.elevation) : month}`,
            date: j.travelDate.getTime(),
            days: j.daysCount,
            elevation: place?.elevation ?? -1,
          };
        })}
      />
    </div>
  );
}
