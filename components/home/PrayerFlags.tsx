'use client';

import { useEffect, useRef } from 'react';
import styles from './home.module.css';

// Traditional order, left to right: sky, air, fire, water, earth
const COLORS = ['#2461B8', '#F8F5EC', '#D13A2E', '#25805A', '#F6BC25'];
const COUNT = 20;
const SAG = 105;
const REACH = 120;

const FLAGS = Array.from({ length: COUNT }, (_, i) => {
  const t = (i + 0.5) / COUNT;
  return { x: Math.round(t * 1440), y: Math.round(14 + (1 - t) * 96 + 4 * SAG * t * (1 - t)) };
});

/** A string of flags that swings in the breeze, is pushed by the pointer, and gusts on click. */
export default function PrayerFlags() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    const scene = svg?.parentElement;
    if (!svg || !scene || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cloths = Array.from(svg.querySelectorAll<SVGGElement>('[data-cloth]'));
    const state = cloths.map(() => ({ angle: 0, speed: 0 }));
    let frame = 0;
    let last: { x: number; y: number } | null = null;

    const toSvg = (e: PointerEvent) => {
      const m = svg.getScreenCTM();
      return m ? { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d } : null;
    };

    const onMove = (e: PointerEvent) => {
      const p = toSvg(e);
      if (p && last) {
        const push = Math.max(-40, Math.min(40, p.x - last.x));
        FLAGS.forEach((f, i) => {
          const distance = Math.hypot(p.x - f.x, p.y - (f.y + 32));
          if (distance < REACH) state[i].speed -= push * (1 - distance / REACH) * 0.22;
        });
      }
      last = p;
    };

    const onDown = (e: PointerEvent) => {
      const p = toSvg(e);
      if (!p) return;
      FLAGS.forEach((f, i) => {
        const away = f.x - p.x;
        state[i].speed -= Math.sign(away || 1) * 7 * Math.exp(-Math.abs(away) / 500);
      });
    };

    const tick = (now: number) => {
      state.forEach((s, i) => {
        const breeze = Math.sin(now / 900 + i * 0.55) * 5 + Math.sin(now / 370 + i * 1.3) * 1.5;
        s.speed = (s.speed + (breeze - s.angle) * 0.022) * 0.95;
        s.angle = Math.max(-75, Math.min(75, s.angle + s.speed));
        cloths[i].setAttribute('transform', `rotate(${s.angle.toFixed(2)}) skewX(${(-s.speed * 3).toFixed(2)})`);
      });
      frame = requestAnimationFrame(tick);
    };

    // Only animate while the hero is on screen
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(scene);
    scene.addEventListener('pointermove', onMove);
    scene.addEventListener('pointerdown', onDown);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.removeEventListener('pointermove', onMove);
      scene.removeEventListener('pointerdown', onDown);
    };
  }, []);

  return (
    <svg ref={ref} viewBox="0 0 1440 290" className={styles.flags} aria-hidden="true">
      <path d={`M0 110Q720 ${62 + SAG * 2} 1440 14`} fill="none" stroke="#F8F5EC" strokeWidth="2" />
      {FLAGS.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y})`}>
          <g data-cloth>
            <path d="M-27 0H27L25 62Q12 68 0 63T-25 64Z" fill={COLORS[i % 5]} />
            <path d="M8 0H27L25 62Q17 66 11 65Z" fill="#0B1E3A" opacity="0.13" />
            <path d="M-17 15H17M-17 24H17M-17 43H17M-17 52H12M-7 33H7" stroke="#0B1E3A" strokeWidth="2" opacity="0.28" />
          </g>
        </g>
      ))}
    </svg>
  );
}
