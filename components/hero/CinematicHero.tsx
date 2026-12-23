'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Compass, ChevronDown, MapPin, Eye, Mountain, ArrowDown } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';

const FOUR_PLACES = [
  { name: 'Pokhara', elevation: '822m', slug: 'pokhara' },
  { name: 'Mustang', elevation: '3,840m', slug: 'mustang' },
  { name: 'Namche Bazaar', elevation: '3,440m', slug: 'namche-bazaar' },
  { name: 'Kathmandu Valley', elevation: '1,400m', slug: 'kathmandu' },
];

export default function CinematicHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 15;
      const y = (e.clientY / innerHeight - 0.5) * 15;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const scrollToExplorer = () => {
    const el = document.getElementById('places-explorer');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToMap = () => {
    const el = document.getElementById('map-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      ref={containerRef}
      className="relative h-screen min-h-[700px] w-full overflow-hidden flex items-center justify-center bg-[#FAFAF9]"
    >
      {/* Background Image Container with Parallax */}
      <motion.div
        style={{
          scale: imageScale,
          y: imageY,
          x: mousePos.x * 0.3,
        }}
        transition={{ type: 'spring', damping: 45, stiffness: 90 }}
        className="absolute inset-0 w-full h-full"
      >
        <Image
          src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=2560&q=90"
          alt="Annapurna Range over Phewa Lake at Dawn, Nepal"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center filter contrast-[1.03] brightness-[0.94]"
        />

        {/* Crisp natural gradients for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#FAFAF9] via-white/30 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-[#FAFAF9]/80" />
      </motion.div>

      {/* Floating Info Pills */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.7 }}
        className="absolute top-28 left-6 sm:left-12 hidden md:flex items-center gap-2.5 text-xs text-neutral-800 bg-white/95 backdrop-blur-md px-4 py-2 rounded-full border border-neutral-200/80 shadow-sm"
      >
        <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
        <span className="font-semibold text-neutral-900">Nepal Travel Journal</span>
        <span className="text-neutral-400">·</span>
        <span className="text-neutral-600">4 Featured Chapters</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.7 }}
        className="absolute top-28 right-6 sm:right-12 hidden md:flex items-center gap-2 text-xs text-neutral-800 bg-white/95 backdrop-blur-md px-4 py-2 rounded-full border border-neutral-200/80 shadow-sm"
      >
        <Mountain className="w-3.5 h-3.5 text-amber-600" />
        <span className="font-medium text-neutral-700">822m — 3,840m Elevation</span>
      </motion.div>

      {/* Main Hero Content */}
      <motion.div
        style={{
          y: textY,
          opacity: textOpacity,
          x: -mousePos.x * 0.15,
        }}
        className="relative z-10 text-center px-6 max-w-4xl mx-auto flex flex-col items-center mt-14"
      >
        {/* Clean Pill Tag */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200/80 text-xs font-semibold text-amber-800 shadow-xs mb-6"
        >
          <Compass className="w-3.5 h-3.5 text-amber-600" />
          <span>HIMALAYAN EXPEDITIONS & MOMENTS</span>
        </motion.div>

        {/* Clean, Modern, Human Main Title */}
        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold text-neutral-900 tracking-tight leading-[1.05]"
        >
          My Travel Journal
        </motion.h1>

        {/* Natural Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-5 text-base sm:text-xl md:text-2xl text-neutral-700 font-normal max-w-2xl text-balance leading-relaxed"
        >
          Four intimate journeys across Nepal — documenting glacial lakes, high-altitude passes, and quiet mountain mornings.
        </motion.p>

        {/* Interactive 4 Places Quick Pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
        >
          {FOUR_PLACES.map((p) => (
            <motion.button
              key={p.slug}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={scrollToExplorer}
              className="px-3.5 py-2 rounded-xl bg-white/95 backdrop-blur-md border border-neutral-200/90 text-xs font-medium text-neutral-800 hover:border-amber-500 hover:text-amber-800 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <MapPin className="w-3 h-3 text-amber-600" />
              <span className="font-semibold">{p.name}</span>
              <span className="text-[10px] text-neutral-500 bg-neutral-100 px-1.5 py-0.5 rounded">
                {p.elevation}
              </span>
            </motion.button>
          ))}
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
        >
          <button
            onClick={scrollToExplorer}
            className="group px-7 py-3.5 rounded-full bg-neutral-900 text-white text-xs sm:text-sm font-semibold transition-all hover:bg-neutral-800 flex items-center gap-2.5 shadow-lg cursor-pointer"
          >
            <span>Explore 4 Chapters</span>
            <Compass className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform duration-300" />
          </button>

          <button
            onClick={scrollToMap}
            className="px-7 py-3.5 rounded-full border border-neutral-300 bg-white/90 backdrop-blur-md text-neutral-800 text-xs sm:text-sm font-semibold transition-all hover:bg-white hover:border-neutral-400 flex items-center gap-2.5 shadow-sm cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-amber-600" />
            <span>Interactive Map</span>
          </button>
        </motion.div>
      </motion.div>

      {/* Bottom Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.7 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 cursor-pointer group"
        onClick={scrollToExplorer}
      >
        <span className="text-[11px] font-medium text-neutral-600 group-hover:text-neutral-900 transition-colors">
          Scroll to explore
        </span>
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          className="w-5 h-8 rounded-full border-2 border-neutral-300 flex items-start justify-center p-1 group-hover:border-amber-600 transition-colors bg-white/80"
        >
          <div className="w-1.5 h-2 rounded-full bg-amber-600" />
        </motion.div>
      </motion.div>
    </div>
  );
}
