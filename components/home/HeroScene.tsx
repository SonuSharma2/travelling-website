'use client';

import { useCallback, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import styles from './home.module.css';

// Scene colours at each time of day; anything between two entries is blended
const VARS = ['sky1', 'sky2', 'sky3', 'sky4', 'far', 'snow1', 'snow2', 'snow3', 'shade1', 'shade2', 'hills', 'near', 'orb'] as const;
const TIMES: { at: number; colors: string[] }[] = [
  { at: 0, colors: ['#123B7D', '#3C78B8', '#F2B48A', '#FBE0A6', '#D9A79B', '#FFF4DF', '#F5C79E', '#B98A92', '#5D7FB0', '#6F7093', '#2F4F73', '#132B4A', '#FFD98A'] },
  { at: 0.4, colors: ['#1C5FB0', '#3F86CC', '#8FC2E8', '#D8ECF5', '#A9C4DA', '#FFFFFF', '#EAF2F8', '#A9BFD2', '#7FA3C8', '#7E95B0', '#3B6B63', '#1D4238', '#FFF6D6'] },
  { at: 0.72, colors: ['#3A2A63', '#8A4478', '#E8705A', '#F9B25E', '#B3677A', '#FFD9B8', '#F08A66', '#8A5273', '#6A4F86', '#4F3F6B', '#3F3159', '#1D1B3A', '#FFB45C'] },
  { at: 0.88, colors: ['#060D22', '#0B1A3C', '#14305C', '#234A78', '#1F3761', '#B9CCE8', '#7F97BF', '#3F5480', '#2E4269', '#22335A', '#12213F', '#070F22', '#F4F1E4'] },
];
const DAY_END = 0.78; // the sun has set by here and the moon takes over

const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 61.803) % 100,
  y: (i * 37.71) % 52,
  size: 1 + (i % 3),
}));

function mix(a: string, b: string, t: number) {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t)).join(' ')})`;
}

function sceneStyle(time: number) {
  const next = TIMES.findIndex((t) => t.at >= time);
  const b = TIMES[next === -1 ? TIMES.length - 1 : next];
  const a = TIMES[next === -1 ? TIMES.length - 1 : Math.max(0, next - 1)];
  const t = b.at === a.at ? 0 : (time - a.at) / (b.at - a.at);
  const style: Record<string, string | number> = {};
  VARS.forEach((name, i) => (style[`--${name}`] = mix(a.colors[i], b.colors[i], t)));

  const night = time > DAY_END;
  const arc = night ? 0.35 + ((time - DAY_END) / (1 - DAY_END)) * 0.3 : time / DAY_END;
  style['--orb-x'] = `${(8 + (night ? time : arc) * 84).toFixed(2)}%`;
  style['--orb-y'] = `${(50 - Math.sin(arc * Math.PI) * 36).toFixed(2)}%`;
  style['--stars'] = Math.max(0, Math.min(1, (time - 0.72) / 0.16));
  return style as CSSProperties;
}

function clock(time: number) {
  const minutes = Math.round((5.5 * 60 + time * 17 * 60) / 15) * 15;
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

/** Hero whose sky follows a draggable sun, with depth that follows the pointer. */
export default function HeroScene({ range, flags, children }: { range: ReactNode; flags: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [time, setTime] = useState(0.14);
  const [dragging, setDragging] = useState(false);

  const handleMove = useCallback(
    (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      if (dragging) setTime(Math.min(1, Math.max(0, (x - 0.08) / 0.84)));
      else if (e.pointerType === 'mouse') el.style.setProperty('--lean', String((0.5 - x) * 2));
    },
    [dragging]
  );

  return (
    <section
      ref={ref}
      className={styles.hero}
      style={sceneStyle(time)}
      onPointerMove={handleMove}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <div className={styles.stars} aria-hidden="true">
        {STARS.map((s, i) => (
          <i key={i} style={{ left: `${s.x.toFixed(2)}%`, top: `${s.y.toFixed(2)}%`, width: s.size, height: s.size }} />
        ))}
      </div>
      <div
        className={styles.orb}
        data-dragging={dragging}
        aria-hidden="true"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
        }}
      />
      {range}
      {flags}
      {children}
      <label className={styles.time}>
        <span>
          Drag the sun <output>{clock(time)}</output>
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={time}
          aria-label="Time of day"
          aria-valuetext={clock(time)}
          onChange={(e) => setTime(Number(e.target.value))}
        />
      </label>
    </section>
  );
}
