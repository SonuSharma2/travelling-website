'use client';

import { useEffect, useRef, useState } from 'react';
import { formatElevation } from '@/lib/places';
import styles from './home.module.css';

const TOP = 4000;

interface Stop {
  slug: string;
  name: string;
  elevation: number;
}

/** Rail that tracks altitude between the journey sections as the page scrolls. */
export default function Altimeter({ stops }: { stops: Stop[] }) {
  const ref = useRef<HTMLElement>(null);
  const [elevation, setElevation] = useState(stops[0].elevation);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const climb = ref.current?.parentElement;
      if (!climb) return;
      const { top, height } = climb.getBoundingClientRect();
      const section = height / stops.length;
      const position = Math.min(stops.length - 1, Math.max(0, -top / section));
      const i = Math.floor(position);
      const next = stops[Math.min(i + 1, stops.length - 1)];
      setElevation(stops[i].elevation + (next.elevation - stops[i].elevation) * (position - i));
      setVisible(top < window.innerHeight * 0.4 && top + height > window.innerHeight * 0.6);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [stops]);

  const goTo = (i: number) => {
    const climb = ref.current?.parentElement;
    if (!climb) return;
    const { top, height } = climb.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + top + (height / stops.length) * i, behavior: 'smooth' });
  };

  return (
    <aside ref={ref} className={styles.altimeter} data-visible={visible} aria-label="Jump to an altitude" inert={!visible}>
      <div className={styles.rail}>
        {stops.map((s, i) => (
          <button
            key={s.slug}
            type="button"
            className={styles.tick}
            style={{ bottom: `${(s.elevation / TOP) * 100}%` }}
            aria-label={`${s.name}, ${formatElevation(s.elevation)}`}
            onClick={() => goTo(i)}
          />
        ))}
        <span aria-hidden="true" className={styles.reading} style={{ bottom: `${(elevation / TOP) * 100}%` }}>
          {formatElevation(elevation)}
        </span>
      </div>
    </aside>
  );
}
