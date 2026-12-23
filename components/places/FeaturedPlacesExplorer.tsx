'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Compass, ArrowRight, Mountain, Calendar, Sparkles, Navigation, Layers, ChevronRight, Eye } from 'lucide-react';

interface PhotoItem {
  id: string;
  imageUrl: string;
  caption?: string | null;
}

interface JourneyItem {
  id: string;
  title: string;
  slug: string;
  cityName: string;
  countryName: string;
  latitude: number;
  longitude: number;
  daysCount: number;
  travelDate: string | Date;
  coverImage: string;
  excerpt: string;
  story: string;
  photos: PhotoItem[];
}

interface FeaturedPlacesExplorerProps {
  journeys: JourneyItem[];
}

const PLACE_METADATA: Record<
  string,
  {
    elevation: string;
    elevationNum: number;
    region: string;
    highlights: string[];
    bestSeason: string;
    vibe: string;
  }
> = {
  pokhara: {
    elevation: '822m',
    elevationNum: 822,
    region: 'Annapurna Foothills',
    highlights: ['Phewa Lake Dawn', 'Machapuchare Reflection', 'Peace Pagoda Trek', 'Lakeside Chai'],
    bestSeason: 'Oct – April',
    vibe: 'Tranquil Waters & Alpine Views',
  },
  mustang: {
    elevation: '3,840m',
    elevationNum: 3840,
    region: 'Trans-Himalayan Plateau',
    highlights: ['Ancient Sky Caves', 'Red Clay Cliffs', 'Walled City of Lo Manthang', 'Centuries-Old Monasteries'],
    bestSeason: 'May – November',
    vibe: 'Mystic High Desert & Tibetan Culture',
  },
  'namche-bazaar': {
    elevation: '3,440m',
    elevationNum: 3440,
    region: 'Khumbu Highlands',
    highlights: ['Gateway to Mt. Everest', 'Sherpa Culture', 'Ama Dablam Viewpoint', 'Himalayan Ridge Trails'],
    bestSeason: 'Sept – Nov / Mar – May',
    vibe: 'High Altitude Mountain Energy',
  },
  kathmandu: {
    elevation: '1,400m',
    elevationNum: 1400,
    region: 'Kathmandu Valley',
    highlights: ['Patan Durbar Square', 'Boudhanath Stupa', 'Living Goddess Temple', 'Ancient Brick Alleys'],
    bestSeason: 'Year Round',
    vibe: 'Living Heritage & Sacred Art',
  },
};

export default function FeaturedPlacesExplorer({ journeys }: FeaturedPlacesExplorerProps) {
  const [activeSlug, setActiveSlug] = useState<string>(journeys[0]?.slug || 'pokhara');
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number>(0);

  const activeJourney = journeys.find((j) => j.slug === activeSlug) || journeys[0];
  const activeMeta = PLACE_METADATA[activeSlug] || {
    elevation: '1,000m',
    elevationNum: 1000,
    region: 'Nepal',
    highlights: ['Scenic Trails', 'Local Culture'],
    bestSeason: 'Autumn / Spring',
    vibe: 'Mountain Journey',
  };

  const handleSelectPlace = (slug: string) => {
    setActiveSlug(slug);
    setSelectedPhotoIndex(0);
  };

  const activePhotoUrl =
    activeJourney?.photos?.[selectedPhotoIndex]?.imageUrl || activeJourney?.coverImage;

  const activePhotoCaption =
    activeJourney?.photos?.[selectedPhotoIndex]?.caption || activeJourney?.excerpt;

  return (
    <section id="places-explorer" className="py-24 px-6 sm:px-8 max-w-7xl mx-auto">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-medium tracking-wide mb-3">
            <Compass className="w-3.5 h-3.5 text-amber-600" />
            <span>Featured 4 Destinations</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 tracking-tight">
            Explore The 4 Chapters
          </h2>
          <p className="mt-3 text-neutral-600 text-base sm:text-lg max-w-xl">
            Selected journeys across Nepal — from tranquil glacial lakes to high-altitude Tibetan plateaus.
          </p>
        </div>

        {/* Places tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-neutral-100 p-1.5 rounded-2xl border border-neutral-200/70">
          {journeys.map((j) => {
            const isActive = j.slug === activeSlug;
            const meta = PLACE_METADATA[j.slug];
            return (
              <button
                key={j.slug}
                onClick={() => handleSelectPlace(j.slug)}
                className={`relative px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-center gap-2 ${
                  isActive ? 'text-neutral-900 font-semibold' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activePlacePill"
                    className="absolute inset-0 bg-white rounded-xl shadow-xs border border-neutral-200/60"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{j.title}</span>
                {meta && (
                  <span
                    className={`relative z-10 text-[10px] px-1.5 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-amber-100 text-amber-800 font-semibold'
                        : 'bg-neutral-200/80 text-neutral-500'
                    }`}
                  >
                    {meta.elevation}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main interactive display card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlug}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="bg-white rounded-3xl border border-neutral-200/80 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Left Column: Interactive Photo Showcase */}
          <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-8 bg-neutral-950 text-white relative min-h-[420px] lg:min-h-[560px]">
            {/* Background image preview with crossfade */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activePhotoUrl}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: 'easeInOut' }}
                className="absolute inset-0"
              >
                <Image
                  src={activePhotoUrl}
                  alt={activeJourney.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover object-center brightness-[0.82] contrast-[1.05]"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/40" />
              </motion.div>
            </AnimatePresence>

            {/* Top badges */}
            <div className="relative z-10 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-medium text-white border border-white/20 flex items-center gap-1.5">
                  <Mountain className="w-3.5 h-3.5 text-amber-400" />
                  <span>{activeMeta.region}</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-xs font-medium text-amber-300 border border-white/10">
                  Elevation {activeMeta.elevation}
                </span>
              </div>

              <span className="text-xs text-white/70 font-mono tracking-wide px-3 py-1 rounded-full bg-black/30 backdrop-blur-md">
                LAT {activeJourney.latitude.toFixed(2)}°N · LON {activeJourney.longitude.toFixed(2)}°E
              </span>
            </div>

            {/* Bottom info on photo */}
            <div className="relative z-10 mt-auto pt-16">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold mb-1 block">
                {activeMeta.vibe}
              </span>
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white mb-2">
                {activeJourney.title}
              </h3>
              <p className="text-sm sm:text-base text-neutral-300 line-clamp-2 max-w-xl mb-6">
                {activePhotoCaption}
              </p>

              {/* Photo thumbnails picker */}
              {activeJourney.photos && activeJourney.photos.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  <span className="text-xs text-neutral-400 mr-1 flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Views:</span>
                  </span>
                  {activeJourney.photos.slice(0, 5).map((photo, pIdx) => {
                    const isSelected = selectedPhotoIndex === pIdx;
                    return (
                      <button
                        key={photo.id || pIdx}
                        onClick={() => setSelectedPhotoIndex(pIdx)}
                        className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition-all cursor-pointer flex-shrink-0 ${
                          isSelected
                            ? 'border-amber-400 scale-105 shadow-md'
                            : 'border-white/30 opacity-70 hover:opacity-100 hover:border-white'
                        }`}
                      >
                        <Image
                          src={photo.imageUrl}
                          alt="Thumbnail preview"
                          fill
                          sizes="60px"
                          className="object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Place Information & Details */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white">
            <div>
              {/* Region and season tags */}
              <div className="flex items-center justify-between pb-6 border-b border-neutral-100">
                <div>
                  <span className="text-xs uppercase tracking-wider text-neutral-400 font-semibold">
                    District / Region
                  </span>
                  <p className="text-base font-semibold text-neutral-900 mt-0.5">
                    {activeJourney.cityName}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs uppercase tracking-wider text-neutral-400 font-semibold">
                    Best Season
                  </span>
                  <p className="text-base font-semibold text-neutral-900 mt-0.5">
                    {activeMeta.bestSeason}
                  </p>
                </div>
              </div>

              {/* Altitude comparison bar */}
              <div className="my-6 p-4 rounded-2xl bg-neutral-50 border border-neutral-200/70">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-neutral-700 flex items-center gap-1.5">
                    <Mountain className="w-3.5 h-3.5 text-amber-600" />
                    Altitude Level
                  </span>
                  <span className="font-bold text-amber-700">{activeMeta.elevation}</span>
                </div>
                <div className="w-full h-2.5 bg-neutral-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, (activeMeta.elevationNum / 4000) * 100)}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-neutral-400 mt-1.5 font-mono">
                  <span>Pokhara (822m)</span>
                  <span>Mustang (3,840m)</span>
                </div>
              </div>

              {/* Highlights pills */}
              <div className="mb-6">
                <span className="text-xs uppercase tracking-wider text-neutral-400 font-semibold block mb-2.5">
                  Key Experiences
                </span>
                <div className="flex flex-wrap gap-2">
                  {activeMeta.highlights.map((h) => (
                    <span
                      key={h}
                      className="px-3 py-1.5 rounded-lg bg-neutral-100 text-neutral-700 text-xs font-medium border border-neutral-200/60"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              {/* Excerpt narrative */}
              <div className="mb-6">
                <span className="text-xs uppercase tracking-wider text-neutral-400 font-semibold block mb-1">
                  Expedition Notes
                </span>
                <p className="text-sm text-neutral-600 leading-relaxed">{activeJourney.excerpt}</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-6 border-t border-neutral-100 flex items-center gap-3">
              <Link
                href={`/journeys/${activeJourney.slug}`}
                className="flex-1 py-3.5 px-6 rounded-2xl bg-neutral-900 text-white font-medium text-sm transition-all hover:bg-neutral-800 flex items-center justify-center gap-2 shadow-sm group"
              >
                <span>Read Full Story</span>
                <ArrowRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              <button
                onClick={() => {
                  const mapEl = document.getElementById('map-section');
                  if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth' });
                }}
                className="py-3.5 px-5 rounded-2xl border border-neutral-200 text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 transition-colors text-sm font-medium flex items-center gap-1.5 cursor-pointer"
                title="View on Map"
              >
                <MapPin className="w-4 h-4 text-amber-600" />
                <span className="hidden sm:inline">Map</span>
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* 4 Places Quick Bar Below */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        {journeys.map((j) => {
          const isCurrent = j.slug === activeSlug;
          const meta = PLACE_METADATA[j.slug];
          return (
            <motion.div
              key={j.slug}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              onClick={() => handleSelectPlace(j.slug)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-white border-amber-500 shadow-md ring-2 ring-amber-500/20'
                  : 'bg-white/70 border-neutral-200/80 hover:bg-white hover:border-neutral-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-neutral-900">{j.title}</span>
                <span className="text-[10px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/60">
                  {meta?.elevation}
                </span>
              </div>
              <p className="text-xs text-neutral-500 line-clamp-1">{meta?.region}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
