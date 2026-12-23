'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MapPin, Camera, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

interface JourneyItem {
  id: string;
  title: string;
  slug: string;
  countryName: string;
  cityName: string;
  travelDate: string | Date;
  daysCount: number;
  coverImage: string;
  excerpt: string;
  photos?: { id: string }[];
  _count?: { photos: number };
}

interface JourneyGridProps {
  journeys: JourneyItem[];
}

export default function JourneyGrid({ journeys }: JourneyGridProps) {
  return (
    <section className="py-24 px-6 sm:px-8 max-w-7xl mx-auto border-t border-neutral-200/80">
      {/* Section Headline */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-medium tracking-wide mb-3">
            <Calendar className="w-3.5 h-3.5 text-amber-600" />
            <span>Complete Photo Folios</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 tracking-tight">
            The 4 Expedition Chapters
          </h2>
          <p className="mt-3 text-neutral-600 text-base sm:text-lg max-w-xl">
            Detailed field notes, full-resolution camera exposures, and route stories for each destination.
          </p>
        </div>

        <Link
          href="/journeys"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-neutral-300 text-neutral-800 text-xs font-semibold hover:border-neutral-400 hover:bg-neutral-50 transition-colors self-start md:self-end"
        >
          <span>View All Folios</span>
          <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
        </Link>
      </div>

      {/* 2x2 Balanced Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {journeys.slice(0, 4).map((j, idx) => {
          const photoCount = j._count?.photos || j.photos?.length || 6;
          const year = new Date(j.travelDate).getFullYear();

          return (
            <motion.div
              key={j.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            >
              <Link
                href={`/journeys/${j.slug}`}
                className="group relative rounded-3xl overflow-hidden bg-white border border-neutral-200/80 shadow-md hover:shadow-xl hover:border-amber-400/80 transition-all duration-300 flex flex-col h-full"
              >
                {/* Image Container */}
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-neutral-100">
                  <Image
                    src={j.coverImage}
                    alt={j.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  {/* Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                    <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-xs font-medium text-neutral-900 shadow-xs">
                      {j.cityName}
                    </span>

                    <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs font-medium text-white flex items-center gap-1.5 border border-white/10">
                      <Camera className="w-3 h-3 text-amber-400" />
                      <span>{photoCount} Exposures</span>
                    </span>
                  </div>

                  {/* Floating open tag on hover */}
                  <div className="absolute bottom-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="px-4 py-2 rounded-xl bg-white text-neutral-900 text-xs font-semibold shadow-lg flex items-center gap-1.5">
                      <span>View Story</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                    </span>
                  </div>
                </div>

                {/* Content Body */}
                <div className="p-6 sm:p-7 flex flex-col justify-between flex-grow">
                  <div>
                    <div className="flex items-center gap-3 text-xs text-neutral-500 mb-2 font-medium">
                      <span className="flex items-center gap-1 text-amber-700">
                        <MapPin className="w-3.5 h-3.5" />
                        {j.cityName}
                      </span>
                      <span>·</span>
                      <span>{j.daysCount} Days</span>
                      <span>·</span>
                      <span>{year}</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 group-hover:text-amber-700 transition-colors">
                      {j.title}
                    </h3>

                    <p className="mt-2.5 text-sm text-neutral-600 leading-relaxed line-clamp-2">
                      {j.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center justify-between text-xs font-semibold text-neutral-500 group-hover:text-neutral-900 transition-colors">
                    <span>Read Memoir & Photographic Collection</span>
                    <ArrowRight className="w-4 h-4 text-amber-600 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
