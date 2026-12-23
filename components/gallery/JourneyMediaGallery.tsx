'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';
import MediaLightbox, { MediaItem } from './MediaLightbox';
import styles from '@/components/journey/journey.module.css';

export default function JourneyMediaGallery({ items }: { items: MediaItem[] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <div className={styles.gallery}>
        {items.map((item, i) => (
          <button key={item.id} type="button" className={styles.shot} onClick={() => setOpen(i)}>
            <Image src={item.imageUrl} alt="" fill sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" />
            {item.videoUrl && (
              <span className={styles.play}>
                <Play className="w-5 h-5 fill-current" aria-label="Video" />
              </span>
            )}
            <span>{item.caption || 'Open photo'}</span>
          </button>
        ))}
      </div>
      <MediaLightbox items={items} currentIndex={open} onClose={() => setOpen(null)} onNavigate={setOpen} />
    </>
  );
}
