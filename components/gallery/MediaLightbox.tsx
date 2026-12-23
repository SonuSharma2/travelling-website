'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, Play, Camera, MapPin } from 'lucide-react';

export interface MediaItem {
  id: string;
  imageUrl: string;
  thumbnailUrl?: string | null;
  videoUrl?: string | null;
  mediaType: string; // 'photo' | 'video'
  caption?: string | null;
  location?: string | null;
  category?: string;
}

interface MediaLightboxProps {
  items: MediaItem[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export default function MediaLightbox({
  items,
  currentIndex,
  onClose,
  onNavigate,
}: MediaLightboxProps) {
  const isOpen = currentIndex !== null && items[currentIndex] !== undefined;
  const currentItem = isOpen ? items[currentIndex!] : null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        if (currentIndex! < items.length - 1) {
          onNavigate(currentIndex! + 1);
        } else {
          onNavigate(0); // loop
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentIndex! > 0) {
          onNavigate(currentIndex! - 1);
        } else {
          onNavigate(items.length - 1); // loop
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, currentIndex, items.length, onClose, onNavigate]);

  if (!isOpen || !currentItem) return null;

  const isVideo = currentItem.mediaType === 'video' && Boolean(currentItem.videoUrl);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-8"
      >
        {/* Top bar controls */}
        <div className="flex items-center justify-between text-white z-10">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono tracking-widest text-[#C47D3B] uppercase">
              {currentItem.mediaType === 'video' ? 'Video Film' : 'Exposure'}
            </span>
            <span className="text-white/40">·</span>
            <span className="text-xs font-sans text-white/70">
              {currentIndex! + 1} of {items.length}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close Lightbox"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Center Media Stage */}
        <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
          {/* Previous Button */}
          {items.length > 1 && (
            <button
              onClick={() => onNavigate(currentIndex! > 0 ? currentIndex! - 1 : items.length - 1)}
              className="absolute left-2 sm:left-6 z-20 p-3 rounded-full bg-black/50 hover:bg-white/20 text-white backdrop-blur-md border border-white/10 transition-all cursor-pointer"
              aria-label="Previous Media"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {/* Media Content with Animation */}
          <motion.div
            key={currentItem.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative max-w-5xl max-h-[75vh] w-full h-full flex items-center justify-center"
          >
            {isVideo ? (
              <div className="relative w-full h-full max-h-[70vh] flex items-center justify-center">
                <video
                  src={currentItem.videoUrl!}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[70vh] max-w-full rounded-2xl shadow-2xl object-contain"
                />
              </div>
            ) : (
              <div className="relative w-full h-full max-h-[75vh]">
                <Image
                  src={currentItem.imageUrl}
                  alt={currentItem.caption || 'Travel Photograph'}
                  fill
                  sizes="100vw"
                  className="object-contain"
                  priority
                />
              </div>
            )}
          </motion.div>

          {/* Next Button */}
          {items.length > 1 && (
            <button
              onClick={() => onNavigate(currentIndex! < items.length - 1 ? currentIndex! + 1 : 0)}
              className="absolute right-2 sm:right-6 z-20 p-3 rounded-full bg-black/50 hover:bg-white/20 text-white backdrop-blur-md border border-white/10 transition-all cursor-pointer"
              aria-label="Next Media"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>

        {/* Bottom Caption & Location Metadata */}
        <div className="max-w-2xl mx-auto text-center z-10">
          {currentItem.caption && (
            <p className="text-sm sm:text-base font-serif italic text-white/90 mb-1">
              &ldquo;{currentItem.caption}&rdquo;
            </p>
          )}
          {currentItem.location && (
            <span className="text-xs font-sans text-[#C47D3B] flex items-center justify-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{currentItem.location}</span>
            </span>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
