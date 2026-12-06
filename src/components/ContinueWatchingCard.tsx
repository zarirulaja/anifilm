'use client';

import React from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { WatchProgressItem } from '@/lib/anime/types';
import { formatDuration } from '@/lib/utils/time';

interface ContinueWatchingCardProps {
  item: WatchProgressItem;
}

export default function ContinueWatchingCard({ item }: ContinueWatchingCardProps) {
  const isMovie = item.mediaType === 'movie';
  const percentage =
    item.durationSeconds > 0
      ? Math.min(100, Math.round((item.progressSeconds / item.durationSeconds) * 100))
      : 0;

  let href = `/watch/${item.animeId}/${item.episodeId}`;
  if (isMovie) {
    const seasonEpMatch = /^s(\d+)e(\d+)$/i.exec(item.episodeId || '');
    href = seasonEpMatch
      ? `/movie/${item.animeId}?type=series&s=${seasonEpMatch[1]}&e=${seasonEpMatch[2]}`
      : `/movie/${item.animeId}`;
  }

  return (
    <Link
      href={href}
      className="group flex flex-col bg-[#19191B] rounded-xl overflow-hidden border border-white/[0.08] hover:border-white/[0.18] transition-colors duration-150"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[#0E0E10]">
        <img
          src={item.poster}
          alt={item.animeTitle}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&q=80';
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#141415]/80 via-transparent to-transparent" />

        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-[#141415]/90 border border-white/[0.16] text-[#EDEDEC] flex items-center justify-center">
            <Play className="w-4 h-4 fill-[#EDEDEC] ml-0.5" strokeWidth={1.5} />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/[0.12]">
          <div
            className={`h-full ${isMovie ? 'bg-[#5B8DEF]' : 'bg-[#E5484D]'}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="p-3 space-y-1">
        <h4 className="text-sm font-medium text-[#EDEDEC] group-hover:text-white line-clamp-1">
          {item.animeTitle}
        </h4>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-[#A1A1A6] line-clamp-1">{item.episodeTitle}</span>
          <span className="font-mono tabular-nums text-[#85858B] shrink-0">
            {formatDuration(item.progressSeconds)}
          </span>
        </div>
      </div>
    </Link>
  );
}
