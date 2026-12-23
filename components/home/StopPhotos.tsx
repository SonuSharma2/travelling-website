'use client';

import { useState } from 'react';
import Image from 'next/image';
import styles from './home.module.css';

export interface StopPhoto {
  src: string;
  caption: string;
}

/** Full-height photo that steps through a journey's pictures on click. */
export default function StopPhotos({ photos, place }: { photos: StopPhoto[]; place: string }) {
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(1); // only fetch pictures once they are wanted
  const many = photos.length > 1;

  const show = (i: number) => {
    setCurrent(i);
    setLoaded(photos.length);
  };

  return (
    <div className={styles.photo} onPointerEnter={() => setLoaded(photos.length)}>
      {photos.slice(0, loaded).map((p, i) => (
        <Image
          key={p.src}
          src={p.src}
          alt={p.caption || place}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          data-current={i === current}
          aria-hidden={i !== current}
        />
      ))}
      {many && (
        <>
          <button
            type="button"
            className={styles.next}
            aria-label={`Next photo of ${place}`}
            onClick={() => show((current + 1) % photos.length)}
          />
          <div className={styles.photoBar}>
            <p aria-live="polite">{photos[current].caption}</p>
            <div>
              {photos.map((p, i) => (
                <button
                  key={p.src}
                  type="button"
                  aria-label={`Photo ${i + 1} of ${photos.length}`}
                  aria-current={i === current}
                  onClick={() => show(i)}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
