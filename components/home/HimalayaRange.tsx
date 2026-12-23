import type { CSSProperties } from 'react';
import styles from './home.module.css';

// Layered Himalayan range, coloured by HeroScene's custom properties. Light comes from the left, so right-hand faces are in shade.
type Point = [number, number];

const noise = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

/** Roughen a line by repeatedly displacing midpoints. Deterministic, so every render matches. */
function rough(points: Point[], amount: number, seed: number, depth = 4): Point[] {
  if (depth === 0) return points;
  const out: Point[] = [];
  points.forEach((p, i) => {
    out.push(p);
    const q = points[i + 1];
    if (!q) return;
    const n = noise(seed + i * 3.7 + depth * 11.3);
    out.push([(p[0] + q[0]) / 2 + n * amount * 0.5, (p[1] + q[1]) / 2 + n * amount]);
  });
  return rough(out, amount * 0.52, seed + 1.9, depth - 1);
}

const line = (points: Point[]) => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

// Alternating valley, peak, valley...
const FAR: Point[] = [[-20, 430], [110, 330], [230, 400], [390, 280], [520, 390], [690, 300], [830, 400], [990, 270], [1150, 390], [1310, 310], [1460, 420]];
const MAIN: Point[] = [[-40, 570], [90, 440], [250, 560], [450, 370], [610, 530], [720, 450], [840, 540], [1060, 235], [1270, 500], [1370, 410], [1500, 540]];
const HILLS: Point[] = [[-40, 700], [160, 610], [380, 690], [620, 620], [860, 700], [1130, 630], [1480, 700]];
const NEAR: Point[] = [[-40, 770], [240, 720], [520, 790], [860, 735], [1200, 800], [1480, 740]];

const area = (points: Point[], amount: number, seed: number) => `M${line(rough(points, amount, seed))}L1500 900L-60 900Z`;

const mainRidge = rough(MAIN, 34, 5);
const step = 2 ** 4;
const shade = MAIN.flatMap((peak, i) => {
  if (i % 2 === 0) return [];
  const rightEdge = mainRidge.slice(i * step, (i + 1) * step + 1);
  const valley = MAIN[i + 1];
  const foot: Point = [peak[0] - 26, valley[1] + 170];
  const spine = rough([foot, [peak[0] + 34, (peak[1] + foot[1]) / 2], peak], 46, i + 2, 3);
  // The next peak's lit slope runs down in front of this shaded one
  const slope = rough([valley, [valley[0] - 95, valley[1] + 190]], 40, i + 7, 3);
  return [`M${line(rightEdge)}L${line(slope)}L${line(spine)}Z`];
});

export default function HimalayaRange() {
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" className={styles.range} aria-hidden="true">
      <defs>
        <linearGradient id="range-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--snow1)" />
          <stop offset="0.45" stopColor="var(--snow2)" />
          <stop offset="1" stopColor="var(--snow3)" />
        </linearGradient>
        <linearGradient id="range-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--shade1)" />
          <stop offset="1" stopColor="var(--shade2)" />
        </linearGradient>
      </defs>
      <path d={area(FAR, 26, 2)} fill="var(--far)" className={styles.layer} style={{ '--depth': '6px' } as CSSProperties} />
      <g className={styles.layer} style={{ '--depth': '13px' } as CSSProperties}>
      <path d={`M${line(mainRidge)}L1500 900L-60 900Z`} fill="url(#range-snow)" />
      {shade.map((d) => (
        <path key={d} d={d} fill="url(#range-shade)" />
      ))}
      </g>
      <path d={area(HILLS, 30, 9)} fill="var(--hills)" className={styles.layer} style={{ '--depth': '22px' } as CSSProperties} />
      <path d={area(NEAR, 22, 14)} fill="var(--near)" className={styles.layer} style={{ '--depth': '34px' } as CSSProperties} />
    </svg>
  );
}
