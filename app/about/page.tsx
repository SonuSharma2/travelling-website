import type { Metadata } from 'next';
import Image from 'next/image';
import prisma from '@/lib/prisma';
import FlagPanels from '@/components/journey/FlagPanels';
import { PLACES, formatElevation } from '@/lib/places';

export const metadata: Metadata = {
  title: 'About — Sonu Sharma',
  description: 'Who keeps this journal, why it is about Nepal, and the cameras that come along.',
};

export const revalidate = 0;

const MEMORIES = [
  {
    slug: 'pokhara',
    title: 'Dawn on Phewa Lake',
    text: 'Renting a wooden cedar boat at 5:30 AM in freezing mist. Annapurna reflecting with terrifying clarity in pure black water.',
  },
  {
    slug: 'mustang',
    title: 'Sky Caves of Chhoser',
    text: 'Climbing 3,000-year-old carved cave ladders into cliff chambers where hermit monks spent decades in silence above the desert floor.',
  },
  {
    slug: 'namche-bazaar',
    title: 'Himalayan Tea in Namche',
    text: 'Sitting beside the cast-iron stove burning dried juniper, sipping seabuckthorn tea as Ama Dablam catches the last orange light.',
  },
];

const GEAR = [
  ['Everyday', 'Leica Q2 (28mm f/1.7)'],
  ['Portraits', 'Leica M11 + 50mm Summilux'],
  ['Medium format', 'Hasselblad 907X 50C'],
  ['Processing', 'Natural color grade, no AI filters'],
];

export default async function AboutPage() {
  const journeys = await prisma.journey.findMany({
    where: { published: true },
    select: { slug: true, daysCount: true, coverImage: true },
  });

  const highest = Math.max(0, ...journeys.map((j) => PLACES[j.slug]?.elevation ?? 0));
  const figures = [
    [String(journeys.length), 'journeys'],
    [String(journeys.reduce((sum, j) => sum + j.daysCount, 0)), 'days on the road'],
    ...(highest > 0 ? [[formatElevation(highest), 'highest point']] : []),
  ];

  const memories = MEMORIES.flatMap((m) => {
    const journey = journeys.find((j) => j.slug === m.slug);
    return journey ? [{ ...m, image: journey.coverImage, place: PLACES[m.slug].name, nepali: PLACES[m.slug].nepali }] : [];
  });

  return (
    <div className="bg-[#F8F5EC] text-[#0B1E3A]">
      <section className="bg-[#C2332A] text-white grid lg:grid-cols-[1fr_1.5fr] pt-16">
        <div className="relative aspect-[4/5] lg:aspect-auto lg:min-h-[680px]">
          <Image
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=85"
            alt="Sonu Sharma"
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 40vw"
          />
        </div>
        <div className="px-5 sm:px-8 lg:px-16 py-12 lg:py-20 flex flex-col justify-center gap-10">
          <h1 className="font-poster text-[clamp(2.2rem,4.4vw,4.2rem)] leading-[1.05] text-balance">
            We walk the ridges of Nepal not to conquer summits, but so that silence may quiet the clamor inside us.
          </h1>
          <dl className="flex flex-wrap gap-x-14 gap-y-6">
            {figures.map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt>{label}</dt>
                <dd className="font-poster text-5xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-[1fr_1.35fr] gap-x-16 gap-y-8">
        <h2 className="font-poster text-4xl lg:text-6xl leading-[1.05]">Why I keep this journal</h2>
        <div className="flex flex-col gap-6 text-lg leading-relaxed max-w-[64ch]">
          <p>
            This website is my personal digital travel museum dedicated entirely to the geography and spirit of Nepal. It is not an agency, nor a commercial guide. It is a quiet, ongoing record of the Himalayan valleys, trans-Himalayan rain shadows, and ancient Newari bazaars that reshaped how I see light, endurance, and stillness.
          </p>
          <p>
            From freezing dawn rows on Phewa Lake with Machapuchare mirrored in glass water, to the wind-sculpted ochre cliffs of Upper Mustang, carrying prime lenses has been my disciplined way of capturing moments that would otherwise vanish into the mountain mist.
          </p>
        </div>
      </section>

      {memories.length > 0 && <FlagPanels panels={memories} />}

      <section className="bg-[#1C4E9C] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-[1fr_1.35fr] gap-x-16 gap-y-8">
          <div>
            <h2 className="font-poster text-4xl lg:text-6xl leading-[1.05]">What&apos;s in the bag</h2>
            <p className="mt-5 text-lg">Prime glass only. Quiet shutters. Natural light without harsh electronic flashes.</p>
          </div>
          <dl>
            {GEAR.map(([use, item]) => (
              <div key={use} className="py-5 border-b-2 border-white/30 sm:flex justify-between gap-8">
                <dt>{use}</dt>
                <dd className="text-xl font-semibold">{item}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
