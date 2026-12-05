'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Play, Calendar, Tv } from 'lucide-react';
import { ScheduleAnimeItem } from '@/lib/anime/types';

interface ScheduleCardProps {
  anime: ScheduleAnimeItem;
}

const FALLBACK_GRADIENTS = [
  'from-red-950/90 via-slate-900 to-slate-950',
  'from-rose-950/90 via-slate-900 to-slate-950',
  'from-amber-950/80 via-slate-900 to-slate-950',
  'from-indigo-950/90 via-slate-900 to-slate-950',
  'from-emerald-950/80 via-slate-900 to-slate-950',
];

function getFallbackStyle(title: string): { gradient: string; initials: string } {
  const words = (title || 'AN')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : (words[0]?.slice(0, 2) || 'AN').toUpperCase();

  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) | 0;
  }
  const gradient = FALLBACK_GRADIENTS[Math.abs(hash) % FALLBACK_GRADIENTS.length];

  return { gradient, initials };
}

function formatEpisodeLabel(ep?: string): string | null {
  if (!ep) return null;
  const trimmed = ep.trim();
  if (!trimmed) return null;
  if (/^(ep|episode)\b/i.test(trimmed)) return trimmed;
  return `Episode ${trimmed}`;
}

export default function ScheduleCard({ anime }: ScheduleCardProps) {
  const [imgError, setImgError] = useState(false);
  const showPoster = Boolean(anime.poster) && !imgError;
  const episodeLabel = formatEpisodeLabel(anime.episodes);
  const fallback = getFallbackStyle(anime.title);

  return (
    <Link
      href={`/anime/${anime.id}`}
      className="group relative flex flex-col bg-surface-card rounded-2xl overflow-hidden border border-slate-800/80 hover:border-red-500/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-red-950/20"
    >
      {/* Poster / Fallback Visual Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-900">
        {showPoster ? (
          <img
            src={anime.poster}
            alt={anime.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${fallback.gradient} flex flex-col items-center justify-center p-4 relative`}
          >
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner mb-2 group-hover:scale-110 transition-transform duration-300">
              <span className="text-2xl font-black tracking-tight text-slate-200">
                {fallback.initials}
              </span>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <Tv className="w-3 h-3 text-red-400/80" />
              Jadwal Rilis
            </span>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

        {/* Badges Header */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none gap-2">
          <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold tracking-wider bg-red-600/90 text-white shadow-md backdrop-blur-md">
            SUB INDO
          </span>

          <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-950/80 text-slate-200 border border-slate-700/70 backdrop-blur-md">
            {anime.dayLabel}
          </span>
        </div>

        {/* Hover Play Icon Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg shadow-red-600/50 scale-90 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-6 h-6 fill-white ml-0.5" />
          </div>
        </div>

        {/* Bottom Info */}
        <div className="absolute bottom-3 left-3 right-3 space-y-1">
          {episodeLabel ? (
            <div className="text-[11px] font-medium text-red-400 flex items-center gap-1">
              <span>{episodeLabel}</span>
            </div>
          ) : (
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-400" />
              <span>Tayang {anime.dayLabel}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Content Footer */}
      <div className="p-3.5 flex flex-col justify-between flex-1 bg-slate-900/60">
        <h3 className="text-sm font-semibold text-slate-100 group-hover:text-red-400 line-clamp-2 transition-colors leading-snug">
          {anime.title}
        </h3>
      </div>
    </Link>
  );
}
