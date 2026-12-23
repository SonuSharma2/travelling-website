'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, ArrowRight, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TimelineJourney {
  id: string;
  title: string;
  slug: string;
  cityName: string;
  countryName: string;
  travelDate: string | Date;
  daysCount: number;
  coverImage: string;
  excerpt: string;
}

interface TravelTimelineProps {
  journeys: TimelineJourney[];
}

export default function TravelTimeline({ journeys }: TravelTimelineProps) {
  const yearsMap: { [year: string]: TimelineJourney[] } = {};
  journeys.forEach((j) => {
    const year = new Date(j.travelDate).getFullYear().toString();
    if (!yearsMap[year]) {
      yearsMap[year] = [];
    }
    yearsMap[year].push(j);
  });

  const years = Object.keys(yearsMap).sort((a, b) => Number(b) - Number(a));
  const [activeYear, setActiveYear] = useState<string>(years[0] || '2026');

  const journeysForYear = yearsMap[activeYear] || [];

  return (
    <section className="py-24 px-6 sm:px-8 max-w-7xl mx-auto border-t border-neutral-200/80">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-medium tracking-wide mb-3">
            <Calendar className="w-3.5 h-3.5 text-amber-600" />
            <span>Chronology</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 tracking-tight">
            Expedition Timeline
          </h2>
          <p className="mt-3 text-neutral-600 text-base sm:text-lg max-w-xl">
            Recorded history of journeys, dates, and days spent in each Himalayan waypoint.
          </p>
        </div>

        {/* Year Selector Pills */}
        <div className="flex items-center gap-2 bg-neutral-100 p-1.5 rounded-2xl border border-neutral-200/80">
          {years.map((year) => {
            const isActive = activeYear === year;
            return (
              <button
                key={year}
                onClick={() => setActiveYear(year)}
                className={`relative px-5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  isActive ? 'text-neutral-900 font-semibold' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTimelineYear"
                    className="absolute inset-0 bg-white rounded-xl shadow-xs border border-neutral-200/60"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{year}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Timeline Cards */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeYear}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {journeysForYear.map((journey) => (
            <Link
              key={journey.id}
              href={`/journeys/${journey.slug}`}
              className="group relative bg-white rounded-2xl overflow-hidden border border-neutral-200/80 hover:border-amber-400 transition-all duration-300 shadow-sm hover:shadow-lg flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                <Image
                  src={journey.coverImage}
                  alt={journey.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />

                <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-white/95 backdrop-blur-md text-[10px] text-neutral-900 font-semibold shadow-xs">
                  {journey.cityName}
                </div>

                <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-medium text-white">
                  {journey.daysCount} Days
                </div>
              </div>

              <div className="p-5 flex flex-col justify-between flex-grow">
                <div>
                  <span className="text-[11px] text-neutral-400 font-medium">
                    {new Date(journey.travelDate).toLocaleDateString('en-US', {
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                  <h3 className="text-lg font-bold text-neutral-900 group-hover:text-amber-700 transition-colors mt-1">
                    {journey.title}
                  </h3>
                  <p className="mt-2 text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                    {journey.excerpt}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs font-semibold text-neutral-500 group-hover:text-neutral-900 transition-colors">
                  <span>View Chapter</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-600 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
