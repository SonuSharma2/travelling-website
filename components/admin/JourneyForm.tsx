'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { createJourney, updateJourney } from '@/app/actions/journeys';
import {
  Upload,
  ArrowLeft,
  Check,
  AlertCircle,
  Plus,
  Trash2,
  Play,
  Camera,
  MapPin,
  Calendar,
  Sparkles,
  ExternalLink,
  Eye,
} from 'lucide-react';

interface JourneyFormProps {
  initialData?: {
    id?: string;
    title: string;
    slug: string;
    countryName: string;
    cityName: string;
    latitude: number;
    longitude: number;
    travelDate: string;
    daysCount: number;
    coverImage: string;
    videoUrl?: string;
    excerpt: string;
    story: string;
    tagList?: string;
    published: boolean;
    floatingFeatured?: boolean;
    floatingRotation?: number;
    diaryEntries?: TempDiaryEntry[];
    timelineEvents?: TempTimelineEvent[];
  };
  isEditing?: boolean;
}

interface TempDiaryEntry {
  title: string;
  content: string;
  location: string;
  entryDate: string;
  imageUrl: string;
}

interface TempTimelineEvent {
  title: string;
  eventDate?: string;
  description: string;
  location: string;
  latitude?: number;
  longitude?: number;
}

export default function JourneyForm({ initialData, isEditing = false }: JourneyFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    countryName: initialData?.countryName || 'Nepal',
    cityName: initialData?.cityName || '',
    latitude: initialData?.latitude ?? 28.2096,
    longitude: initialData?.longitude ?? 83.9856,
    travelDate: initialData?.travelDate || new Date().toISOString().slice(0, 10),
    daysCount: initialData?.daysCount ?? 4,
    coverImage:
      initialData?.coverImage ||
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=85',
    videoUrl: initialData?.videoUrl || '',
    excerpt: initialData?.excerpt || '',
    story: initialData?.story || '',
    tagList: initialData?.tagList || 'Mountains, Glacial Lakes, Hiking',
    published: initialData?.published ?? true,
    floatingFeatured: initialData?.floatingFeatured ?? true,
    floatingRotation: initialData?.floatingRotation ?? -3,
  });

  // Diary entries list
  const [diaryEntries, setDiaryEntries] = useState<TempDiaryEntry[]>(initialData?.diaryEntries ?? []);

  // Timeline events list
  const [timelineEvents, setTimelineEvents] = useState<TempTimelineEvent[]>(initialData?.timelineEvents ?? []);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    if (!isEditing || !formData.slug) {
      const generatedSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setFormData((prev) => ({ ...prev, title, slug: generatedSlug }));
    } else {
      setFormData((prev) => ({ ...prev, title }));
    }
  };

  const addDiaryEntry = () => {
    setDiaryEntries([
      ...diaryEntries,
      {
        title: '',
        content: '',
        location: formData.cityName,
        entryDate: formData.travelDate,
        imageUrl: '',
      },
    ]);
  };

  const removeDiaryEntry = (index: number) => {
    setDiaryEntries(diaryEntries.filter((_, i) => i !== index));
  };

  const addTimelineEvent = () => {
    setTimelineEvents([
      ...timelineEvents,
      {
        title: '',
        description: '',
        location: formData.cityName,
        latitude: formData.latitude,
        longitude: formData.longitude,
      },
    ]);
  };

  const removeTimelineEvent = (index: number) => {
    setTimelineEvents(timelineEvents.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const lists = {
      diaryEntries: diaryEntries.filter((d) => d.title.trim() || d.content.trim()),
      timelineEvents: timelineEvents.filter((t) => t.title.trim()),
    };

    try {
      if (isEditing && initialData?.id) {
        await updateJourney(initialData.id, { ...formData, ...lists });
      } else {
        await createJourney({
          ...formData,
          ...lists,
          photos: [{ imageUrl: formData.coverImage, location: formData.cityName }],
        });
      }
      setSuccess(true);
      setTimeout(() => {
        router.push('/admin/journeys');
        router.refresh();
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while saving the journey.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl mx-auto pb-24 space-y-12">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/80 pb-6">
        <Link
          href="/admin/journeys"
          className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-widest text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Expeditions</span>
        </Link>

        <div className="flex items-center gap-3">
          {formData.slug && (
            <Link
              href={`/journeys/${formData.slug}`}
              target="_blank"
              className="px-4 py-2 rounded-full border border-neutral-300 text-xs font-sans font-medium text-neutral-700 hover:bg-neutral-100 flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Memory</span>
            </Link>
          )}

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-full bg-[#141518] text-white text-xs font-sans uppercase tracking-widest font-semibold hover:bg-[#C47D3B] transition-colors shadow-md disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Saving Memory...' : isEditing ? 'Save Changes' : 'Publish to Journal'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-2xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-center gap-2">
          <Check className="w-4 h-4 flex-shrink-0" />
          <span>Journey saved successfully! Redirecting...</span>
        </div>
      )}

      {/* 1. Core Destination Info */}
      <div className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-xs space-y-6">
        <div className="flex items-center gap-2 border-b border-neutral-100 pb-4">
          <Sparkles className="w-4 h-4 text-[#C47D3B]" />
          <h2 className="text-xl font-serif font-bold text-neutral-900">
            Journey Destination & Title
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
              Poetic Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={handleTitleChange}
              placeholder="e.g. Somewhere Between the Mountains"
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:border-[#C47D3B] text-sm"
            />
          </div>

          <div>
            <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
              Destination City / Valley *
            </label>
            <input
              type="text"
              required
              value={formData.cityName}
              onChange={(e) => setFormData({ ...formData, cityName: e.target.value })}
              placeholder="e.g. Pokhara Valley"
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:border-[#C47D3B] text-sm"
            />
          </div>

          <div>
            <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="pokhara-valley"
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 font-mono text-xs focus:outline-none focus:border-[#C47D3B]"
            />
          </div>

          <div>
            <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
              Country
            </label>
            <input
              type="text"
              value={formData.countryName}
              onChange={(e) => setFormData({ ...formData, countryName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:border-[#C47D3B] text-sm"
            />
          </div>

          <div>
            <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
              Travel Date
            </label>
            <input
              type="date"
              value={formData.travelDate}
              onChange={(e) => setFormData({ ...formData, travelDate: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:border-[#C47D3B] text-sm"
            />
          </div>

          <div>
            <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
              Days Spent
            </label>
            <input
              type="number"
              min={1}
              value={formData.daysCount}
              onChange={(e) => setFormData({ ...formData, daysCount: Number(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:border-[#C47D3B] text-sm"
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
            Categories & Tags (comma separated)
          </label>
          <input
            type="text"
            value={formData.tagList}
            onChange={(e) => setFormData({ ...formData, tagList: e.target.value })}
            placeholder="Mountains, Alpine Lakes, Road Trip, Solo Trek"
            className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:outline-none focus:border-[#C47D3B] text-sm"
          />
        </div>
      </div>

      {/* 2. Media & Cover Settings */}
      <div className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-xs space-y-6">
        <div className="flex items-center gap-2 border-b border-neutral-100 pb-4">
          <Camera className="w-4 h-4 text-[#C47D3B]" />
          <h2 className="text-xl font-serif font-bold text-neutral-900">
            Cover Visual & Video Reel
          </h2>
        </div>

        <div>
          <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
            Cover Photo URL *
          </label>
          <input
            type="url"
            required
            value={formData.coverImage}
            onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
            placeholder="https://images.unsplash.com/..."
            className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#C47D3B]"
          />
          {formData.coverImage && (
            <div className="mt-3 relative w-full h-48 rounded-2xl overflow-hidden bg-neutral-100">
              <Image src={formData.coverImage} alt="Cover preview" fill className="object-cover" />
            </div>
          )}
        </div>

        <div>
          <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
            Optional Video Reel URL (.mp4 or stream link)
          </label>
          <input
            type="url"
            value={formData.videoUrl}
            onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
            placeholder="https://example.com/reel.mp4"
            className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#C47D3B]"
          />
        </div>

      </div>

      {/* 3. Memoir Story & Short Excerpt */}
      <div className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-xs space-y-6">
        <h2 className="text-xl font-serif font-bold text-neutral-900 border-b border-neutral-100 pb-4">
          Memoir & Storytelling
        </h2>

        <div>
          <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
            Introductory Excerpt * (1–2 sentences)
          </label>
          <textarea
            required
            rows={2}
            value={formData.excerpt}
            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            placeholder="A short poetic impression that sets the mood..."
            className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#C47D3B]"
          />
        </div>

        <div>
          <label className="text-xs uppercase font-sans tracking-wider text-neutral-500 font-semibold block mb-2">
            Full Travel Story Narrative *
          </label>
          <textarea
            required
            rows={8}
            value={formData.story}
            onChange={(e) => setFormData({ ...formData, story: e.target.value })}
            placeholder="Write freely in paragraphs about the roads, weather, sensations, and quiet observations..."
            className="w-full px-4 py-3 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:border-[#C47D3B] leading-relaxed"
          />
        </div>
      </div>

      {/* 4. Multiple Diary Log Entries (Section 5 requirement) */}
      <div className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <div>
            <h2 className="text-xl font-serif font-bold text-neutral-900">
              Individual Diary Log Entries
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Add individual moments with their own title, date, location, and thoughts.
            </p>
          </div>
          <button
            type="button"
            onClick={addDiaryEntry}
            className="px-4 py-2 rounded-full border border-neutral-300 text-xs font-sans font-medium text-neutral-800 hover:bg-neutral-50 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Entry</span>
          </button>
        </div>

        <div className="space-y-6">
          {diaryEntries.map((entry, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-neutral-50/80 border border-neutral-200/70 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  Entry #{idx + 1}
                </span>
                
                  <button
                    type="button"
                    onClick={() => removeDiaryEntry(idx)}
                    className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Entry Title (e.g. Dawn on the Wooden Skiff)"
                  value={entry.title}
                  onChange={(e) => {
                    const next = [...diaryEntries];
                    next[idx].title = e.target.value;
                    setDiaryEntries(next);
                  }}
                  className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-xs bg-white focus:outline-none"
                />

                <input
                  type="text"
                  placeholder="Location (e.g. Phewa Lake Pier)"
                  value={entry.location}
                  onChange={(e) => {
                    const next = [...diaryEntries];
                    next[idx].location = e.target.value;
                    setDiaryEntries(next);
                  }}
                  className="px-3.5 py-2.5 rounded-xl border border-neutral-200 text-xs bg-white focus:outline-none"
                />
              </div>

              <textarea
                rows={3}
                placeholder="What happened in this specific moment..."
                value={entry.content}
                onChange={(e) => {
                  const next = [...diaryEntries];
                  next[idx].content = e.target.value;
                  setDiaryEntries(next);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-xs bg-white focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 5. Timeline Waypoints (Section 5 requirement) */}
      <div className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <div>
            <h2 className="text-xl font-serif font-bold text-neutral-900">
              Route Timeline & Waypoints
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Key checkpoints, trail summits, or overnight stops.
            </p>
          </div>
          <button
            type="button"
            onClick={addTimelineEvent}
            className="px-4 py-2 rounded-full border border-neutral-300 text-xs font-sans font-medium text-neutral-800 hover:bg-neutral-50 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Waypoint</span>
          </button>
        </div>

        <div className="space-y-4">
          {timelineEvents.map((event, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-neutral-50/80 border border-neutral-200/70 grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              <input
                type="text"
                placeholder="Waypoint Title (e.g. High Pass Summit)"
                value={event.title}
                onChange={(e) => {
                  const next = [...timelineEvents];
                  next[idx].title = e.target.value;
                  setTimelineEvents(next);
                }}
                className="px-3 py-2 rounded-xl border border-neutral-200 text-xs bg-white focus:outline-none"
              />

              <input
                type="text"
                placeholder="Short Note or Altitude"
                value={event.description}
                onChange={(e) => {
                  const next = [...timelineEvents];
                  next[idx].description = e.target.value;
                  setTimelineEvents(next);
                }}
                className="px-3 py-2 rounded-xl border border-neutral-200 text-xs bg-white focus:outline-none"
              />

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Location Name"
                  value={event.location}
                  onChange={(e) => {
                    const next = [...timelineEvents];
                    next[idx].location = e.target.value;
                    setTimelineEvents(next);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-xs bg-white focus:outline-none"
                />
                
                  <button
                    type="button"
                    onClick={() => removeTimelineEvent(idx)}
                    className="p-2 text-neutral-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Publishing Status */}
      <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-xs flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="publishedStatus"
            checked={formData.published}
            onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
            className="w-4 h-4 accent-[#C47D3B]"
          />
          <label htmlFor="publishedStatus" className="text-sm font-medium text-neutral-900 cursor-pointer">
            Published (visible to public visitors)
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-8 py-3.5 rounded-full bg-[#141518] text-white text-xs font-sans uppercase tracking-widest font-semibold hover:bg-[#C47D3B] transition-colors shadow-lg disabled:opacity-50 cursor-pointer"
        >
          {loading ? 'Saving Memory...' : isEditing ? 'Save All Changes' : 'Publish Journey'}
        </button>
      </div>
    </form>
  );
}
