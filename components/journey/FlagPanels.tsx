'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { flagStyle } from '@/lib/places';
import styles from './journey.module.css';

export interface FlagPanel {
  slug: string;
  image: string;
  place: string;
  nepali?: string;
  title: string;
  text: string;
  facts?: string;
}

const PER_ROW = 4;

/** Tall flag-coloured panels; the one under the pointer or focus opens up. */
export default function FlagPanels({ panels }: { panels: FlagPanel[] }) {
  const [active, setActive] = useState(panels[0]?.slug);
  const rows = Array.from({ length: Math.ceil(panels.length / PER_ROW) }, (_, i) =>
    panels.slice(i * PER_ROW, (i + 1) * PER_ROW)
  );

  return rows.map((row, i) => {
    const open = row.some((p) => p.slug === active) ? active : row[0].slug;
    return (
      <div key={i} className={styles.panels}>
        {row.map((p) => (
          <motion.div
            key={p.slug}
            layout="position"
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
            className={styles.panel}
            data-open={p.slug === open}
            style={flagStyle(p.slug)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(p.slug)}
          >
            <Link href={`/journeys/${p.slug}`} onFocus={() => setActive(p.slug)}>
              <div className={styles.panelPhoto}>
                <Image src={p.image} alt="" fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
              </div>
              <div className={styles.panelCopy}>
                <p lang={p.nepali ? 'ne' : undefined} className={`font-poster ${styles.panelName}`}>
                  {p.nepali ?? p.place}
                </p>
                <p className={styles.panelPlace}>{p.facts ?? p.place}</p>
                <div className={styles.panelMore}>
                  <h2 className="font-poster">{p.title}</h2>
                  <p>{p.text}</p>
                  <span>
                    Read the story <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    );
  });
}
