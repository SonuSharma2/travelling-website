'use client';

import { useState } from 'react';
import FlagPanels, { type FlagPanel } from './FlagPanels';
import styles from './journey.module.css';

export type IndexedJourney = FlagPanel & { date: number; days: number; elevation: number };

const SORTS = [
  { label: 'Newest', compare: (a: IndexedJourney, b: IndexedJourney) => b.date - a.date },
  { label: 'Highest', compare: (a: IndexedJourney, b: IndexedJourney) => b.elevation - a.elevation },
  { label: 'Longest', compare: (a: IndexedJourney, b: IndexedJourney) => b.days - a.days },
];

export default function JourneyIndex({ journeys }: { journeys: IndexedJourney[] }) {
  const [sort, setSort] = useState(SORTS[0]);

  return (
    <>
      <div className={styles.indexHead}>
        <h1 className="font-poster">Where would you go first?</h1>
        <div role="group" aria-label="Sort journeys" className={styles.choices}>
          {SORTS.map((s) => (
            <button key={s.label} type="button" aria-pressed={s === sort} onClick={() => setSort(s)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      {journeys.length === 0 ? (
        <p className={styles.empty}>No journeys are published yet.</p>
      ) : (
        <FlagPanels panels={[...journeys].sort(sort.compare)} />
      )}
    </>
  );
}
