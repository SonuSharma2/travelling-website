import type { CSSProperties } from 'react';

/** Facts about places that aren't stored on a journey, keyed by journey slug, lowest first. */
export const PLACES: Record<string, { name: string; nepali: string; elevation: number }> = {
  pokhara: { name: 'Pokhara', nepali: 'पोखरा', elevation: 822 },
  kathmandu: { name: 'Kathmandu', nepali: 'काठमाडौँ', elevation: 1400 },
  'namche-bazaar': { name: 'Namche Bazaar', nepali: 'नाम्चे बजार', elevation: 3440 },
  mustang: { name: 'Upper Mustang', nepali: 'मुस्ताङ', elevation: 3840 },
};

export const formatElevation = (m: number) => `${Math.round(m).toLocaleString('en-US')} m`;

// Prayer flag colours from earth upwards; blue, the sky, is kept for maps and closing sections
const FIELDS = [
  { field: '#F6BC25', ink: '#0B1E3A', button: '#0B1E3A', buttonInk: '#FFFFFF' },
  { field: '#1D6B4B', ink: '#FFFFFF', button: '#FFFFFF', buttonInk: '#0B1E3A' },
  { field: '#C2332A', ink: '#FFFFFF', button: '#FFFFFF', buttonInk: '#0B1E3A' },
  { field: '#F8F5EC', ink: '#0B1E3A', button: '#0B1E3A', buttonInk: '#FFFFFF' },
];

/** A journey's flag colours as custom properties. Places without an entry take a colour from their slug. */
export function flagStyle(slug: string) {
  const known = Object.keys(PLACES).indexOf(slug);
  const index = known >= 0 ? known : Array.from(slug).reduce((sum, c) => sum + c.charCodeAt(0), 0);
  const c = FIELDS[index % FIELDS.length];
  return { '--field': c.field, '--ink': c.ink, '--button': c.button, '--button-ink': c.buttonInk } as CSSProperties;
}

/** Dates are stored as midnight UTC, so format them there to keep the day right everywhere. */
export const formatDay = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
