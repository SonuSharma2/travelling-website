import { cache } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { PLACES, flagStyle, formatDay, formatElevation } from '@/lib/places';
import DiaryReader from '@/components/journey/DiaryReader';
import JourneyMediaGallery from '@/components/gallery/JourneyMediaGallery';
import styles from '@/components/journey/journey.module.css';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 0;

/** Drafts are only returned to a signed-in admin. */
const getJourney = cache(async (slug: string) => {
  const journey = await prisma.journey.findUnique({
    where: { slug },
    include: {
      photos: { orderBy: { displayOrder: 'asc' } },
      diaryEntries: { orderBy: { displayOrder: 'asc' } },
      timelineEvents: { orderBy: { displayOrder: 'asc' } },
    },
  });
  if (!journey || (!journey.published && !(await getAdminSession()))) return null;
  return journey;
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const journey = await getJourney(slug);
  if (!journey) return { title: 'Journey not found' };

  const title = `${journey.title} — ${journey.cityName}, ${journey.countryName}`;
  return {
    title,
    description: journey.excerpt,
    robots: journey.published ? undefined : { index: false },
    openGraph: {
      title,
      description: journey.excerpt,
      images: [{ url: journey.coverImage, width: 1200, height: 630, alt: journey.title }],
    },
  };
}

export default async function JourneyPage({ params }: PageProps) {
  const { slug } = await params;
  const journey = await getJourney(slug);
  if (!journey) notFound();

  const others = await prisma.journey.findMany({
    where: { published: true },
    orderBy: { travelDate: 'asc' },
    select: { title: true, slug: true, cityName: true },
  });
  const next = others[(others.findIndex((j) => j.slug === slug) + 1) % others.length];

  const place = PLACES[slug];
  const [opening, ...story] = journey.story.split(/\n\s*\n/).filter((p) => p.trim());

  return (
    <article className="bg-[#F8F5EC] text-[#0B1E3A]" style={flagStyle(slug)}>
      <div className={styles.progress} aria-hidden="true" />
      {!journey.published && <p className={styles.draft}>Draft. Only you can see this page.</p>}

      <div className={styles.cover}>
        <Image src={journey.coverImage} alt="" fill priority sizes="100vw" className="object-cover" />
      </div>

      <header className={styles.title}>
        <div className={`${styles.wrap} ${styles.titleGrid}`}>
          <div>
            {place && (
              <p lang="ne" className={`font-poster ${styles.bigName}`}>
                {place.nepali}
              </p>
            )}
            <h1 className="font-poster">{journey.title}</h1>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>Where</dt>
              <dd>{journey.cityName}</dd>
            </div>
            <div>
              <dt>When</dt>
              <dd>{formatDay(journey.travelDate, { month: 'long', year: 'numeric' })}</dd>
            </div>
            <div>
              <dt>Length</dt>
              <dd>
                {journey.daysCount} {journey.daysCount === 1 ? 'day' : 'days'}
              </dd>
            </div>
            {place && (
              <div>
                <dt>Altitude</dt>
                <dd>{formatElevation(place.elevation)}</dd>
              </div>
            )}
          </dl>
        </div>
      </header>

      <section className={`${styles.wrap} ${styles.story}`}>
        <p className="font-poster">{opening}</p>
        <div>
          {story.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </section>

      {journey.diaryEntries.length > 0 && (
        <section className={`${styles.section} bg-[#1C4E9C] text-white`}>
          <div className={styles.wrap}>
            <h2 className="font-poster">From the diary</h2>
            <DiaryReader
              pages={journey.diaryEntries.map((e) => ({
                id: e.id,
                title: e.title,
                content: e.content,
                day: e.entryDate && formatDay(e.entryDate, { month: 'long', day: 'numeric' }),
                location: e.location,
                imageUrl: e.imageUrl,
              }))}
            />
          </div>
        </section>
      )}

      {journey.photos.length > 0 && (
        <section className={`${styles.section} ${styles.wrap}`}>
          <h2 className="font-poster">Photos and films</h2>
          <JourneyMediaGallery items={journey.photos} />
        </section>
      )}

      {journey.timelineEvents.length > 0 && (
        <section className={`${styles.section} ${styles.title}`}>
          <div className={styles.wrap}>
            <h2 className="font-poster">The route</h2>
            <ol className={styles.route}>
              {journey.timelineEvents.map((event) => (
                <li key={event.id}>
                  <h3 className="font-poster">{event.title}</h3>
                  <p className="mt-1 font-semibold">
                    {[event.location, event.eventDate && formatDay(event.eventDate, { month: 'long', day: 'numeric' })]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                  {event.description && <p className="mt-2 leading-relaxed">{event.description}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {next && next.slug !== slug && (
        <Link href={`/journeys/${next.slug}`} className={styles.nextUp} style={flagStyle(next.slug)}>
          <div className={styles.wrap}>
            <div>
              <p className="text-lg font-semibold">Next journey: {PLACES[next.slug]?.name ?? next.cityName}</p>
              <p className="font-poster text-[clamp(2.2rem,5vw,4.6rem)] leading-tight">{next.title}</p>
            </div>
            <ArrowRight aria-hidden="true" />
          </div>
        </Link>
      )}
    </article>
  );
}
