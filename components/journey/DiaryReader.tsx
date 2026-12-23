'use client';

import { useState } from 'react';
import Image from 'next/image';
import styles from './journey.module.css';

export interface DiaryPage {
  id: string;
  title: string;
  content: string;
  day: string | null;
  location: string | null;
  imageUrl: string | null;
}

export default function DiaryReader({ pages }: { pages: DiaryPage[] }) {
  const [current, setCurrent] = useState(0);
  const page = pages[current];

  return (
    <div className={styles.diary}>
      <div className={styles.days} role="group" aria-label="Diary entries">
        {pages.map((p, i) => (
          <button key={p.id} type="button" aria-pressed={i === current} onClick={() => setCurrent(i)}>
            {p.day && <span>{p.day}</span>}
            <strong className="font-poster">{p.title}</strong>
          </button>
        ))}
      </div>
      <div key={page.id} className={styles.page} aria-live="polite">
        {page.imageUrl && (
          <div className={styles.pagePhoto}>
            <Image src={page.imageUrl} alt="" fill sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" />
          </div>
        )}
        <div className={styles.pageText}>
          <p>{page.content}</p>
          {page.location && <p className="mt-4 font-semibold">{page.location}</p>}
        </div>
      </div>
    </div>
  );
}
