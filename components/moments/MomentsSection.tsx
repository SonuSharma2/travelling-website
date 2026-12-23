'use client';

import Image from 'next/image';
import { Clock, MapPin, Camera } from 'lucide-react';
import { motion } from 'motion/react';

interface MomentItem {
  id: string;
  caption: string;
  location: string;
  timeNote: string;
  imageUrl: string;
  destination: string;
}

const FOUR_PLACES_MOMENTS: MomentItem[] = [
  {
    id: 'm1',
    destination: 'Pokhara',
    caption: 'Clay cup of sweet ginger chai warming cold palms while dawn fog rises off Phewa Lake.',
    location: 'Lakeside, Pokhara',
    timeNote: '06:15 AM · Dawn Light',
    imageUrl: 'https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'm2',
    destination: 'Mustang',
    caption: 'Pack horses resting beneath towering red clay formations after crossing the wind-swept high pass.',
    location: 'Dhakmar, Upper Mustang',
    timeNote: '03:15 PM · Altitude 3,800m',
    imageUrl: 'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'm3',
    destination: 'Namche Bazaar',
    caption: 'Weathered prayer flags carrying mantras into the Himalayan wind above the horseshoe bowl.',
    location: 'Khumjung Ridge, 3,790m',
    timeNote: '11:10 AM · High Mountain Sun',
    imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'm4',
    destination: 'Kathmandu Valley',
    caption: 'A single butter lamp flickering in the dark carved wooden recess of an ancient pagoda shrine.',
    location: 'Patan Durbar Square',
    timeNote: '07:20 PM · Dusk',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1000&q=80',
  },
];

export default function MomentsSection() {
  return (
    <section className="py-24 px-6 sm:px-8 max-w-7xl mx-auto border-t border-neutral-200/80">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-medium tracking-wide mb-3">
            <Camera className="w-3.5 h-3.5 text-amber-600" />
            <span>Field Impressions</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 tracking-tight">
            Moments From The Trail
          </h2>
          <p className="mt-3 text-neutral-600 text-base sm:text-lg max-w-xl">
            Candid impressions and quiet observations collected from each of the 4 destinations.
          </p>
        </div>
      </div>

      {/* 4 Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {FOUR_PLACES_MOMENTS.map((moment, index) => (
          <motion.div
            key={moment.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: index * 0.1 }}
            className="group bg-white p-4 sm:p-5 rounded-2xl border border-neutral-200/80 hover:border-amber-400 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
          >
            {/* Photo */}
            <div className="relative w-full aspect-[4/5] rounded-xl overflow-hidden mb-4 bg-neutral-100">
              <Image
                src={moment.imageUrl}
                alt={moment.caption}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-50" />

              <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-medium text-white border border-white/10">
                {moment.destination}
              </div>

              <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-sm border border-neutral-200 text-[10px] text-neutral-800 font-medium flex items-center gap-1.5 shadow-xs">
                <Clock className="w-3 h-3 text-amber-600" />
                <span>{moment.timeNote}</span>
              </div>
            </div>

            {/* Caption */}
            <div className="flex flex-col justify-between flex-grow">
              <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed font-normal">
                {moment.caption}
              </p>

              <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500 font-medium">
                <span className="flex items-center gap-1 text-amber-700">
                  <MapPin className="w-3 h-3" />
                  {moment.location}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
