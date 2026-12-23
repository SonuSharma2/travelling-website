'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Compass, ArrowRight, Mountain, Sparkles, Navigation, Layers, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface JourneySummary {
  id: string;
  title: string;
  slug: string;
  cityName: string;
  countryName: string;
  latitude: number;
  longitude: number;
  coverImage: string;
  travelDate: string | Date;
  daysCount: number;
  excerpt: string;
}

interface InteractiveWorldMapProps {
  journeys: JourneySummary[];
}

const NEPAL_GEO_DATA: Record<
  string,
  { elevation: string; elevationMeters: number; region: 'Himalayas' | 'Mid-Hills'; district: string; highlight: string }
> = {
  pokhara: {
    elevation: '822m',
    elevationMeters: 822,
    region: 'Mid-Hills',
    district: 'Kaski District',
    highlight: 'Phewa Lake & Annapurna Range',
  },
  mustang: {
    elevation: '3,840m',
    elevationMeters: 3840,
    region: 'Himalayas',
    district: 'Mustang District',
    highlight: 'Upper Mustang & Ancient Caves',
  },
  'namche-bazaar': {
    elevation: '3,440m',
    elevationMeters: 3440,
    region: 'Himalayas',
    district: 'Solukhumbu District',
    highlight: 'Sherpa Capital & Everest Gateway',
  },
  kathmandu: {
    elevation: '1,400m',
    elevationMeters: 1400,
    region: 'Mid-Hills',
    district: 'Kathmandu Valley',
    highlight: 'Patan Durbar & Newar Heritage',
  },
};

export default function InteractiveWorldMap({ journeys }: InteractiveWorldMapProps) {
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [activePin, setActivePin] = useState<JourneySummary | null>(journeys[0] || null);

  // Nepal Geographic Bounding Box:
  const getNepalCoordinates = (lat: number, lng: number) => {
    const minLng = 81.0;
    const maxLng = 87.8;
    const minLat = 26.5;
    const maxLat = 29.8;

    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 100;

    return { x: Math.max(10, Math.min(90, x)), y: Math.max(15, Math.min(85, y)) };
  };

  const regions = ['All', 'Himalayas', 'Mid-Hills'];

  const filteredJourneys = useMemo(() => {
    if (selectedRegion === 'All') return journeys;
    return journeys.filter((j) => {
      const geo = NEPAL_GEO_DATA[j.slug];
      return geo?.region === selectedRegion;
    });
  }, [journeys, selectedRegion]);

  return (
    <section id="map-section" className="py-24 px-6 sm:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-medium tracking-wide mb-3">
            <Compass className="w-3.5 h-3.5 text-amber-600" />
            <span>Interactive Geography</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 tracking-tight">
            Where I&apos;ve Been In Nepal
          </h2>
          <p className="mt-3 text-neutral-600 text-base sm:text-lg max-w-xl">
            Explore the 4 documented expedition waypoints across the Himalayan chain and central valleys.
          </p>
        </div>

        {/* Region Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-neutral-100 p-1.5 rounded-2xl border border-neutral-200/80">
          {regions.map((region) => {
            const isSelected = selectedRegion === region;
            const count =
              region === 'All'
                ? journeys.length
                : journeys.filter((j) => NEPAL_GEO_DATA[j.slug]?.region === region).length;

            return (
              <button
                key={region}
                onClick={() => setSelectedRegion(region)}
                className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isSelected ? 'text-neutral-900 font-semibold' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="activeMapRegion"
                    className="absolute inset-0 bg-white rounded-xl shadow-xs border border-neutral-200/60"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{region}</span>
                <span className="relative z-10 text-[10px] text-neutral-400">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Map Stage */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[21/9] min-h-[460px] rounded-3xl overflow-hidden border border-neutral-200 bg-gradient-to-b from-[#F5F4F0] to-[#EBE8E0] shadow-xl p-6 sm:p-10 flex flex-col justify-between">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
          <div className="w-full h-full bg-[radial-gradient(#000000_1px,transparent_1px)] bg-[size:20px_20px]" />
        </div>

        {/* Realistic Nepal Topographic Silhouette SVG */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-6 sm:p-12">
          <svg viewBox="0 0 900 450" className="w-full h-full object-contain filter drop-shadow-sm opacity-85">
            {/* Nepal Bounding Silhouette */}
            <path
              d="M 100,160 Q 200,90 320,110 T 520,115 T 700,140 T 830,195 L 810,250 Q 690,270 520,280 T 290,290 T 110,250 Z"
              fill="#FFFFFF"
              stroke="#D6D1C4"
              strokeWidth="2.5"
            />
            {/* Mountain Ridges */}
            <path
              d="M 140,170 Q 250,120 370,130 T 580,140 T 760,185"
              fill="none"
              stroke="#B45309"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.45"
            />
            <path
              d="M 130,200 Q 260,185 410,195 T 630,210 T 750,230"
              fill="none"
              stroke="#A8A29E"
              strokeWidth="1.5"
              opacity="0.4"
            />
            {/* Watermark Label */}
            <text
              x="50%"
              y="54%"
              textAnchor="middle"
              className="text-2xl sm:text-3xl uppercase tracking-[0.3em] fill-neutral-300 font-bold select-none"
            >
              Himalayan Kingdom of Nepal
            </text>
          </svg>
        </div>

        {/* Map Header Overlay */}
        <div className="relative z-10 flex items-center justify-between pointer-events-none">
          <div className="px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200/80 text-xs font-medium text-neutral-700 shadow-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Interactive Pins Active ({filteredJourneys.length} Waypoints)</span>
          </div>

          <div className="text-[11px] font-mono text-neutral-500 hidden sm:block bg-white/80 backdrop-blur-md px-3 py-1 rounded-full border border-neutral-200/60">
            LAT 27°–29° N · LON 83°–87° E
          </div>
        </div>

        {/* Interactive Waypoint Pins Container */}
        <div className="absolute inset-0 w-full h-full p-6 sm:p-12">
          {filteredJourneys.map((j) => {
            const coords = getNepalCoordinates(j.latitude, j.longitude);
            const geo = NEPAL_GEO_DATA[j.slug] || {
              elevation: '1,000m',
              region: 'Mid-Hills',
              district: 'Nepal',
              highlight: 'Explore',
            };
            const isActive = activePin?.slug === j.slug;

            return (
              <div
                key={j.id}
                style={{
                  left: `${coords.x}%`,
                  top: `${coords.y}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
              >
                {/* Outer pulsing radar ring */}
                <motion.div
                  animate={{
                    scale: [1, 2.5, 1],
                    opacity: [0.6, 0, 0.6],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.6,
                    ease: 'easeInOut',
                  }}
                  className="absolute -inset-2.5 rounded-full bg-amber-500/25 pointer-events-none"
                />

                {/* Pin button */}
                <button
                  onClick={() => setActivePin(j)}
                  className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer shadow-md ${
                    isActive
                      ? 'bg-amber-600 text-white scale-125 ring-4 ring-amber-500/30 shadow-lg'
                      : 'bg-white text-neutral-800 border border-neutral-300 hover:border-amber-600 hover:scale-110'
                  }`}
                  aria-label={`Select ${j.title}`}
                >
                  <MapPin className="w-5 h-5 fill-current" />
                </button>

                {/* Pin Label */}
                <div
                  onClick={() => setActivePin(j)}
                  className="absolute top-11 left-1/2 -translate-x-1/2 whitespace-nowrap cursor-pointer flex flex-col items-center"
                >
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border shadow-xs transition-colors ${
                      isActive
                        ? 'bg-neutral-900 text-white border-neutral-900'
                        : 'bg-white/95 text-neutral-800 border-neutral-200 hover:border-amber-500'
                    }`}
                  >
                    {j.title}
                  </span>
                  <span className="text-[10px] text-amber-700 font-semibold mt-0.5 bg-amber-50 px-1 rounded">
                    {geo.elevation}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Destination Preview Card at Bottom Right */}
        <AnimatePresence mode="wait">
          {activePin && (
            <motion.div
              key={activePin.slug}
              initial={{ opacity: 0, y: 15, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="relative z-30 self-end w-full max-w-sm sm:max-w-md bg-white rounded-2xl p-4 sm:p-5 shadow-2xl border border-neutral-200/90 pointer-events-auto"
            >
              <div className="flex gap-4 items-center">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden flex-shrink-0">
                  <Image
                    src={activePin.coverImage}
                    alt={activePin.title}
                    fill
                    className="object-cover"
                    sizes="120px"
                  />
                  <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-medium text-white">
                    {NEPAL_GEO_DATA[activePin.slug]?.elevation}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] uppercase font-semibold text-amber-700 tracking-wider">
                      {NEPAL_GEO_DATA[activePin.slug]?.region}
                    </span>
                    <span className="text-[11px] font-medium text-neutral-500">
                      {activePin.daysCount} Days
                    </span>
                  </div>

                  <h4 className="text-base sm:text-lg font-bold text-neutral-900 truncate">
                    {activePin.title}
                  </h4>

                  <p className="text-xs text-neutral-600 line-clamp-2 mt-1">
                    {activePin.excerpt}
                  </p>

                  <Link
                    href={`/journeys/${activePin.slug}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-900 hover:text-amber-700 transition-colors"
                  >
                    <span>View Chapter Folio</span>
                    <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Elevation comparison strip */}
      <div className="mt-8 p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-xs">
        <h4 className="text-sm font-semibold text-neutral-900 mb-4 flex items-center gap-2">
          <Mountain className="w-4 h-4 text-amber-600" />
          <span>Elevation Profile of the 4 Featured Destinations</span>
        </h4>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {journeys.map((j) => {
            const geo = NEPAL_GEO_DATA[j.slug];
            const pct = geo ? (geo.elevationMeters / 4000) * 100 : 25;
            const isCurrent = activePin?.slug === j.slug;

            return (
              <div
                key={j.slug}
                onClick={() => setActivePin(j)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-amber-50/60 border-amber-400 ring-2 ring-amber-400/20'
                    : 'bg-neutral-50 border-neutral-200/70 hover:bg-neutral-100/70'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-neutral-800">{j.title}</span>
                  <span className="font-bold text-amber-800">{geo?.elevation}</span>
                </div>
                <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${pct}%` }}
                    className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full"
                  />
                </div>
                <span className="text-[10px] text-neutral-500 mt-1 block">{geo?.district}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
