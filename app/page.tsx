import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight } from 'lucide-react';
import prisma from '@/lib/prisma';
import { PLACES, flagStyle, formatElevation } from '@/lib/places';
import { NEPAL_BORDER, NEPAL_VIEWBOX, project } from '@/lib/nepal';
import HeroScene from '@/components/home/HeroScene';
import HimalayaRange from '@/components/home/HimalayaRange';
import StopPhotos from '@/components/home/StopPhotos';
import PrayerFlags from '@/components/home/PrayerFlags';
import Altimeter from '@/components/home/Altimeter';
import styles from '@/components/home/home.module.css';

export const revalidate = 0; // Dynamic server rendering for live updates

/** Cover first, then the gallery, without repeating the same file at another size. */
function photosOf(journey: { coverImage: string; photos: { imageUrl: string; caption: string | null }[] }) {
  const file = (url: string) => url.split('?')[0];
  const cover = journey.photos.find((p) => file(p.imageUrl) === file(journey.coverImage));
  const rest = journey.photos.filter(
    (p, i, all) =>
      file(p.imageUrl) !== file(journey.coverImage) && all.findIndex((q) => file(q.imageUrl) === file(p.imageUrl)) === i
  );
  return [
    { src: journey.coverImage, caption: cover?.caption ?? '' },
    ...rest.map((p) => ({ src: p.imageUrl, caption: p.caption ?? '' })),
  ];
}

export default async function HomePage() {
  const journeys = await prisma.journey.findMany({
    where: { published: true },
    orderBy: { travelDate: 'desc' },
    include: { photos: { orderBy: { displayOrder: 'asc' } } },
  });

  // The climb needs a known altitude; every other journey is still on /journeys
  const climb = journeys
    .filter((j) => j.slug in PLACES)
    .map((j) => ({ ...j, place: PLACES[j.slug] }))
    .sort((a, b) => a.place.elevation - b.place.elevation);

  const stops = climb.map((j) => ({ slug: j.slug, name: j.place.name, elevation: j.place.elevation }));

  return (
    <>
      <HeroScene range={<HimalayaRange />} flags={<PrayerFlags />}>
        <div className={styles.heroText}>
          <h1 className="font-poster">Somewhere, I left a piece of me</h1>
        </div>
        <div className={styles.start}>
          <a href={climb.length > 0 ? '#climb' : '/journeys'} className="flag-button">
            Start the climb <ArrowDown className="w-4 h-4" />
          </a>
          {climb.length > 1 && (
            <p>
              {climb.length} journeys through Nepal, from {formatElevation(stops[0].elevation)} to{' '}
              {formatElevation(stops[stops.length - 1].elevation)}
            </p>
          )}
        </div>
      </HeroScene>

      {climb.length > 0 && (
        <div id="climb" className={styles.climb}>
          {climb.map((j) => (
              <section
                key={j.id}
                className={styles.stop}
                style={flagStyle(j.slug)}
              >
                <StopPhotos photos={photosOf(j)} place={j.place.name} />
                <div className={styles.copy}>
                  <p className="text-lg font-semibold">
                    {j.place.name}, {formatElevation(j.place.elevation)}
                  </p>
                  <p lang="ne" className={`font-poster ${styles.nepali}`}>
                    {j.place.nepali}
                  </p>
                  <h2 className="font-poster">{j.title}</h2>
                  <p className="mt-5 text-lg leading-relaxed">{j.excerpt}</p>
                  <Link href={`/journeys/${j.slug}`} className="mt-8 flag-button">
                    Read the {j.daysCount}-day story <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </section>
          ))}
          <Altimeter stops={stops} />
        </div>
      )}

      <section className={styles.summit}>
        <div>
          <h2 className="font-poster">Every place, on one map</h2>
          <div className={styles.map}>
            <svg viewBox={`0 0 ${NEPAL_VIEWBOX.width} ${NEPAL_VIEWBOX.height}`} aria-hidden="true">
              <path d={NEPAL_BORDER} fill="#0B1E3A" transform="translate(7 9)" opacity="0.45" />
              <path d={NEPAL_BORDER} fill="#F8F5EC" />
            </svg>
            {climb.map((j, i) => {
              const { x, y } = project(j.latitude, j.longitude);
              return (
                <Link
                  key={j.id}
                  href={`/journeys/${j.slug}`}
                  className={styles.pin}
                  data-above={j.slug === 'namche-bazaar'}
                  style={{ left: `${x}%`, top: `${y}%`, color: '#0B1E3A', '--flag': ['#F6BC25', '#1D6B4B', '#C2332A', '#1C4E9C'][i % 4] } as CSSProperties}
                >
                  <i />
                  <span>{j.place.name}</span>
                  <div className={styles.preview} aria-hidden="true">
                    <div>
                      <Image src={j.coverImage} alt="" fill sizes="240px" className="object-cover" />
                    </div>
                    <p>{j.title}</p>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/map" className="flag-button">
              Explore the map <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/journeys" className="flag-button" style={{ '--button': '#FFFFFF' } as CSSProperties}>
              See all journeys
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
