'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, MapPin, Calendar, Camera, Play, Sparkles, Filter } from 'lucide-react';

interface JourneyItem {
  id: string;
  title: string;
  slug: string;
  countryName: string;
  cityName: string;
  travelDate: string | Date;
  daysCount: number;
  coverImage: string;
  videoUrl?: string | null;
  excerpt: string;
  tagList?: string;
  photos?: { id: string; mediaType?: string }[];
  _count?: { photos: number };
}

interface EditorialJourneysCollectionProps {
  journeys: JourneyItem[];
}

export default function EditorialJourneysCollection({ journeys }: EditorialJourneysCollectionProps) {
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');

  // Extract all distinct tags and years
  const tags = useMemo(() => {
    const set = new Set<string>();
    set.add('All');
    journeys.forEach((j) => {
      if (j.tagList) {
        j.tagList.split(',').forEach((t) => set.add(t.trim()));
      }
    });
    return Array.from(set);
  }, [journeys]);

  const years = useMemo(() => {
    const set = new Set<string>();
    set.add('All');
    journeys.forEach((j) => {
      const yr = new Date(j.travelDate).getFullYear().toString();
      set.add(yr);
    });
    return Array.from(set);
  }, [journeys]);

  const filteredJourneys = useMemo(() => {
    return journeys.filter((j) => {
      const matchTag =
        selectedTag === 'All' ||
        (j.tagList && j.tagList.toLowerCase().includes(selectedTag.toLowerCase()));
      const matchYear =
        selectedYear === 'All' ||
        new Date(j.travelDate).getFullYear().toString() === selectedYear;
      return matchTag && matchYear;
    });
  }, [journeys, selectedTag, selectedYear]);

  return (
    <section id="collection-section" className="py-24 sm:py-32 px-6 sm:px-8 max-w-7xl mx-auto">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8 border-b border-neutral-200/80 pb-10">
        <div>
          <span className="text-xs uppercase font-sans tracking-[0.25em] text-[#C47D3B] font-semibold block mb-3">
            Curated Expeditions Archive
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif font-normal text-[#141518] tracking-tight">
            The Travel Collection
          </h2>
          <p className="mt-3 text-neutral-600 font-sans text-base sm:text-lg max-w-xl">
            Each chapter represents an unbroken journey across remote Himalayan roads, living heritage valleys, and sacred shrines.
          </p>
        </div>

        {/* Filter Controls with Framer Motion layoutId */}
        <div className="flex flex-col gap-3 self-start md:self-end">
          <span className="text-[11px] font-sans font-medium uppercase tracking-wider text-neutral-400">
            Filter by Journey Theme
          </span>
          <div className="flex flex-wrap items-center gap-1.5 bg-neutral-100/80 p-1.5 rounded-2xl border border-neutral-200/70">
            {tags.slice(0, 5).map((tag) => {
              const isActive = selectedTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-sans font-medium transition-colors cursor-pointer ${
                    isActive ? 'text-neutral-900 font-semibold' : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeCollectionTag"
                      className="absolute inset-0 bg-white rounded-xl shadow-xs border border-neutral-200/60"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{tag}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Editorial Asymmetrical Layout: Mixed Large Landscapes & Portrait Spreads */}
      <div className="flex flex-col gap-16">
        <AnimatePresence mode="popLayout">
          {filteredJourneys.map((j, index) => {
            const isHero = index === 0;
            const photoCount = j._count?.photos || j.photos?.length || 4;
            const year = new Date(j.travelDate).getFullYear();
            const tagArray = j.tagList ? j.tagList.split(',').map((t) => t.trim()) : [];

            if (isHero) {
              // 1. Large Hero Landscape Feature for the Top Chapter
              return (
                <motion.div
                  key={j.id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.6 }}
                  className="w-full"
                >
                  <Link
                    href={`/journeys/${j.slug}`}
                    data-cursor="View Memory"
                    className="group block rounded-3xl overflow-hidden bg-white border border-neutral-200/80 shadow-lg hover:shadow-2xl hover:border-[#C47D3B]/40 transition-all duration-500"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                      <div className="lg:col-span-8 relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto min-h-[380px] lg:min-h-[520px] overflow-hidden bg-neutral-100">
                        <Image
                          src={j.coverImage}
                          alt={j.title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 66vw"
                          className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                          priority
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40 group-hover:opacity-60 transition-opacity" />

                        {j.videoUrl && (
                          <div className="absolute top-5 right-5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-xs font-sans text-white flex items-center gap-1.5 border border-white/20">
                            <Play className="w-3 h-3 fill-white" />
                            <span>Film Reel Included</span>
                          </div>
                        )}

                        <div className="absolute bottom-5 left-5 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-xs font-sans font-medium text-neutral-900 shadow-sm flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[#C47D3B]" />
                          <span>{j.cityName}</span>
                        </div>
                      </div>

                      <div className="lg:col-span-4 p-8 sm:p-12 flex flex-col justify-between bg-white">
                        <div>
                          <div className="flex items-center gap-3 text-xs font-sans text-neutral-500 mb-3">
                            <span className="uppercase tracking-widest text-[#C47D3B] font-semibold">
                              Featured Journey
                            </span>
                            <span>·</span>
                            <span>{year}</span>
                            <span>·</span>
                            <span>{j.daysCount} Days</span>
                          </div>

                          <h3 className="text-3xl sm:text-4xl font-serif font-bold text-neutral-900 group-hover:text-[#C47D3B] transition-colors leading-tight">
                            {j.title}
                          </h3>

                          <p className="mt-4 text-sm sm:text-base text-neutral-600 font-sans leading-relaxed line-clamp-4">
                            {j.excerpt}
                          </p>

                          {/* Tags */}
                          <div className="mt-6 flex flex-wrap gap-2">
                            {tagArray.map((tag) => (
                              <span
                                key={tag}
                                className="px-3 py-1 rounded-lg bg-neutral-100 text-neutral-700 text-xs font-medium border border-neutral-200/50"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-neutral-100 flex items-center justify-between text-xs font-sans font-semibold text-neutral-900">
                          <span className="flex items-center gap-2 text-neutral-500">
                            <Camera className="w-4 h-4 text-[#C47D3B]" />
                            <span>{photoCount} Photographs</span>
                          </span>
                          <span className="group-hover:translate-x-1.5 transition-transform text-[#C47D3B] flex items-center gap-1">
                            <span>Open Chapter</span>
                            <ArrowRight className="w-4 h-4" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            }

            // 2. Secondary Chapters in Balanced Asymmetrical Grid
            return (
              <motion.div
                key={j.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link
                  href={`/journeys/${j.slug}`}
                  data-cursor="View Memory"
                  className="group block rounded-3xl overflow-hidden bg-white border border-neutral-200/80 shadow-md hover:shadow-2xl hover:border-[#C47D3B]/40 transition-all duration-500"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                    <div className="md:col-span-6 relative aspect-[16/10] md:aspect-auto min-h-[300px] overflow-hidden bg-neutral-100">
                      <Image
                        src={j.coverImage}
                        alt={j.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-1000 ease-out group-hover:scale-106"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-30 group-hover:opacity-50 transition-opacity" />

                      <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-xs font-sans font-medium text-neutral-900 shadow-xs flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-[#C47D3B]" />
                        <span>{j.cityName}</span>
                      </div>
                    </div>

                    <div className="md:col-span-6 p-7 sm:p-10 flex flex-col justify-between bg-white">
                      <div>
                        <div className="flex items-center gap-2.5 text-xs font-sans text-neutral-500 mb-2">
                          <span className="text-[#C47D3B] font-semibold">{year}</span>
                          <span>·</span>
                          <span>{j.daysCount} Days Expedition</span>
                        </div>

                        <h3 className="text-2xl sm:text-3xl font-serif font-bold text-neutral-900 group-hover:text-[#C47D3B] transition-colors leading-tight">
                          {j.title}
                        </h3>

                        <p className="mt-3 text-sm text-neutral-600 font-sans leading-relaxed line-clamp-3">
                          {j.excerpt}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-1.5">
                          {tagArray.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded-md bg-neutral-100 text-neutral-600 text-xs font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between text-xs font-sans font-semibold">
                        <span className="text-neutral-500">{photoCount} Photographs</span>
                        <span className="text-[#C47D3B] group-hover:translate-x-1 transition-transform flex items-center gap-1">
                          <span>Read Story</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
