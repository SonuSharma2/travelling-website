'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { NEPAL_BORDER, NEPAL_VIEWBOX, project } from '@/lib/nepal';
import { flagStyle, formatElevation } from '@/lib/places';
import styles from './map.module.css';

export interface MapStop {
  slug: string;
  name: string;
  title: string;
  excerpt: string;
  image: string;
  when: string;
  days: number;
  elevation: number | null;
  latitude: number;
  longitude: number;
}

const { width, height } = NEPAL_VIEWBOX;

/** Stops arrive in travel order; playing walks the route from the first to the last. */
export default function JourneyMap({ stops }: { stops: MapStop[] }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (current < stops.length - 1) setCurrent(current + 1);
      if (current >= stops.length - 2) setPlaying(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, [playing, current, stops.length]);

  const select = (i: number) => {
    setPlaying(false);
    setCurrent(i);
  };

  const togglePlay = () => {
    if (!playing && current === stops.length - 1) setCurrent(0);
    setPlaying(!playing);
  };

  const points = stops.map((s) => {
    const p = project(s.latitude, s.longitude);
    return { left: p.x, top: p.y, x: (p.x / 100) * width, y: (p.y / 100) * height };
  });
  const stop = stops[current];
  const highest = Math.max(1, ...stops.map((s) => s.elevation ?? 0));

  return (
    <>
      <div className={styles.stage}>
        <div className={styles.left}>
          <div className={styles.head}>
            <h1 className="font-poster">Where I&apos;ve been in Nepal</h1>
            {stops.length > 1 && (
              <button type="button" className="flag-button" onClick={togglePlay}>
                {playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                {playing ? 'Pause' : 'Play the route'}
              </button>
            )}
          </div>

          <div className={styles.map}>
            <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
              <path d={NEPAL_BORDER} fill="#0B1E3A" transform="translate(7 9)" opacity="0.45" />
              <path d={NEPAL_BORDER} fill="#F8F5EC" />
              {points.slice(1).map((p, i) => {
                const from = points[i];
                const bend = `${(from.x + p.x) / 2 + (p.y - from.y) * 0.22} ${(from.y + p.y) / 2 - (p.x - from.x) * 0.22}`;
                return (
                  <path
                    key={stops[i + 1].slug}
                    d={`M${from.x} ${from.y}Q${bend} ${p.x} ${p.y}`}
                    pathLength={1}
                    className={styles.leg}
                    data-done={i < current}
                  />
                );
              })}
            </svg>
            {stops.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                className={styles.pin}
                aria-pressed={i === current}
                data-above={stops.some(
                  (o) => o !== s && Math.abs(o.latitude - s.latitude) < 0.4 && s.longitude - o.longitude > 0 && s.longitude - o.longitude < 2
                )}
                style={{ left: `${points[i].left}%`, top: `${points[i].top}%`, ...flagStyle(s.slug) } as CSSProperties}
                onClick={() => select(i)}
              >
                <i />
                <span>{s.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div key={stop.slug} className={styles.card} style={flagStyle(stop.slug)} aria-live={playing ? 'off' : 'polite'}>
          <div className={styles.cardPhoto}>
            <Image src={stop.image} alt="" fill sizes="(max-width: 1024px) 100vw, 34vw" className="object-cover" />
          </div>
          <div className={styles.cardCopy}>
            <p className="font-semibold">
              {stop.name}, {stop.when}
            </p>
            <h2 className="font-poster">{stop.title}</h2>
            <p className="leading-relaxed">{stop.excerpt}</p>
            <Link href={`/journeys/${stop.slug}`} className="flag-button">
              Read the {stop.days}-day story <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <section className={styles.heights}>
        <h2 className="font-poster">How high each one is</h2>
        <div className={styles.peaks}>
          {stops.map(
            (s, i) =>
              s.elevation !== null && (
                <button
                  key={s.slug}
                  type="button"
                  className={styles.peak}
                  aria-pressed={i === current}
                  style={{ ...flagStyle(s.slug), '--share': s.elevation / highest } as CSSProperties}
                  onClick={() => select(i)}
                >
                  <strong className="font-poster">{formatElevation(s.elevation)}</strong>
                  <i aria-hidden="true" />
                  <span>{s.name}</span>
                </button>
              )
          )}
        </div>
      </section>
    </>
  );
}
