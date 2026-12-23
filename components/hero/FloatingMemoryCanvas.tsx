'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { MapPin, Play } from 'lucide-react';

interface FloatingMemory {
  id: string;
  slug: string;
  title: string;
  location: string;
  date: string;
  imageUrl: string;
  hasVideo?: boolean;
  aspect: string;
  initialRotation: number;
  depth: number;
  position: {
    left?: string;
    right?: string;
    top?: string;
    bottom?: string;
  };
  floatDuration: number;
  widthClass: string;
}

// 4 distinct flagship journeys staggered gracefully across the canvas with zero vertical overlap
const MEMORIES: FloatingMemory[] = [
  // 1. Top Left - Pokhara Annapurna Sanctuary
  {
    id: 'mem-1',
    slug: 'pokhara',
    title: 'Somewhere Between the Mountains',
    location: 'Pokhara Valley',
    date: '822m · March 2026',
    imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=85',
    hasVideo: true,
    aspect: 'aspect-[3/4]',
    initialRotation: -4,
    depth: 1.15,
    position: { left: '6%', top: '14%' },
    floatDuration: 7.2,
    widthClass: 'w-48 sm:w-54 xl:w-60',
  },
  // 2. Bottom Mid-Left - Mustang High Desert Cliffs
  {
    id: 'mem-2',
    slug: 'mustang',
    title: 'Kingdom Behind the Wind',
    location: 'Upper Mustang',
    date: '3,840m · May 2026',
    imageUrl: 'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1200&q=85',
    hasVideo: true,
    aspect: 'aspect-[4/3]',
    initialRotation: 3.5,
    depth: 0.9,
    position: { left: '30%', bottom: '18%' },
    floatDuration: 8.5,
    widthClass: 'w-52 sm:w-58 xl:w-64',
  },
  // 3. Top Mid-Right - Kathmandu Patan Durbar Square
  {
    id: 'mem-3',
    slug: 'kathmandu',
    title: 'Courtyards of Living Gods',
    location: 'Patan Durbar',
    date: '1,400m · Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=1200&q=85',
    aspect: 'aspect-[4/5]',
    initialRotation: -3,
    depth: 1.05,
    position: { right: '30%', top: '14%' },
    floatDuration: 7.8,
    widthClass: 'w-48 sm:w-54 xl:w-60',
  },
  // 4. Bottom Right - Khumbu High Himalayan Peak
  {
    id: 'mem-4',
    slug: 'namche-bazaar',
    title: 'Where the Clouds Sleep',
    location: 'Khumbu Highlands',
    date: '3,440m · Oct 2026',
    imageUrl: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=85',
    hasVideo: true,
    aspect: 'aspect-[3/4]',
    initialRotation: 4,
    depth: 1.2,
    position: { right: '6%', bottom: '18%' },
    floatDuration: 9.1,
    widthClass: 'w-48 sm:w-54 xl:w-60',
  },
];

export default function FloatingMemoryCanvas() {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Mouse-following 3D spatial parallax across the entire canvas
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 35;
      const y = (e.clientY / innerHeight - 0.5) * 35;
      setMouseOffset({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <section className="relative h-screen w-full overflow-hidden bg-[#FAF8F5] select-none">
      {/* Subtle film grain texture overlay */}
      <div className="absolute inset-0 bg-grain pointer-events-none opacity-40 z-0" />

      {/* Atmospheric warm ambient glows */}
      <div className="absolute w-[600px] h-[600px] rounded-full bg-amber-500/5 blur-[120px] pointer-events-none -top-24 -left-24" />
      <div className="absolute w-[600px] h-[600px] rounded-full bg-amber-700/5 blur-[120px] pointer-events-none -bottom-24 -right-24" />

      {/* DESKTOP & TABLET: Full-Screen Layered Spatial Floating Canvas */}
      <div className="hidden sm:block absolute inset-0 pointer-events-none z-10">
        {MEMORIES.map((item) => {
          const isHovered = hoveredId === item.id;
          const parallaxX = mouseOffset.x * item.depth;
          const parallaxY = mouseOffset.y * item.depth;

          return (
            <motion.div
              key={item.id}
              style={{
                ...item.position,
                position: 'absolute',
              }}
              animate={{
                x: parallaxX,
                y: [parallaxY, parallaxY - 12, parallaxY],
              }}
              transition={{
                x: { type: 'spring', damping: 32, stiffness: 55 },
                y: {
                  repeat: Infinity,
                  duration: item.floatDuration,
                  ease: 'easeInOut',
                },
              }}
              className="pointer-events-auto"
            >
              <Link
                href={`/journeys/${item.slug}`}
                data-cursor="View Memory"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="group block relative cursor-pointer"
              >
                <motion.div
                  animate={{
                    rotate: isHovered ? 0 : item.initialRotation,
                    scale: isHovered ? 1.08 : 1,
                    y: isHovered ? -8 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                  className={`relative rounded-2xl overflow-hidden bg-white p-3 pb-3.5 transition-shadow duration-500 ${
                    isHovered
                      ? 'shadow-2xl ring-2 ring-[#C47D3B]/50'
                      : 'shadow-lg border border-black/5 hover:shadow-xl'
                  } ${item.widthClass}`}
                >
                  {/* Photo Frame */}
                  <div className={`relative w-full ${item.aspect} rounded-xl overflow-hidden bg-neutral-100`}>
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="400px"
                      className="object-cover filter contrast-[1.02] brightness-[0.96] transition-transform duration-700 ease-out group-hover:scale-106"
                      priority
                    />

                    {/* Gradient shadow on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-25 group-hover:opacity-50 transition-opacity" />

                    {/* Reel badge */}
                    {item.hasVideo && (
                      <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-sans font-medium text-white flex items-center gap-1 border border-white/20">
                        <Play className="w-2.5 h-2.5 fill-white" />
                        <span>Reel</span>
                      </div>
                    )}
                  </div>

                  {/* Clean, elegant destination caption bar */}
                  <div className="pt-2.5 px-0.5 flex flex-col">
                    <div className="flex items-center justify-between text-[11px] font-sans font-medium text-neutral-500">
                      <span className="flex items-center gap-1 text-[#C47D3B]">
                        <MapPin className="w-3 h-3" />
                        {item.location}
                      </span>
                      <span>{item.date}</span>
                    </div>

                    <h4 className="text-sm font-serif font-bold text-neutral-900 group-hover:text-[#C47D3B] transition-colors mt-0.5 truncate leading-snug">
                      {item.title}
                    </h4>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* MOBILE: Flowing Touch-Friendly Floating Cards Layout */}
      <div className="sm:hidden absolute inset-0 z-10 overflow-y-auto px-4 pt-24 pb-20 flex flex-col gap-6">
        {MEMORIES.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
          >
            <Link
              href={`/journeys/${item.slug}`}
              className="block bg-white p-3 pb-3.5 rounded-2xl border border-neutral-200/80 shadow-md active:scale-98 transition-all"
            >
              <div className={`relative w-full ${item.aspect} rounded-xl overflow-hidden`}>
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
                {item.hasVideo && (
                  <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] text-white flex items-center gap-1">
                    <Play className="w-2.5 h-2.5 fill-white" />
                    <span>Reel</span>
                  </div>
                )}
              </div>
              <div className="pt-2.5 px-0.5 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-sans font-medium text-[#C47D3B] block">
                    {item.location}
                  </span>
                  <h4 className="text-sm font-serif font-bold text-neutral-900">{item.title}</h4>
                </div>
                <span className="text-[11px] text-neutral-400 font-sans">{item.date}</span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
