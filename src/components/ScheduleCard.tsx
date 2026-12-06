'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { ScheduleAnimeItem } from '@/lib/anime/types';

interface ScheduleCardProps {
  anime: ScheduleAnimeItem;
}

function getInitials(title: string): string {
  const words = (title || 'AN')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return words.length >= 2
    ? `${words[0][0]}${words[1][0]}`.toUpperCase()
    : (words[0]?.slice(0, 2) || 'AN').toUpperCase();
}

function formatScheduleMeta(anime: ScheduleAnimeItem): string {
  const parts: string[] = [];
  if (anime.episodes) {
    const trimmed = anime.episodes.trim();
    if (trimmed) {
      parts.push(/^(ep|episode)\b/i.test(trimmed) ? trimmed.replace(/^episode\s+/i, 'EP ') : `EP ${trimmed}`);
    }
  }
  parts.push(anime.dayLabel);
  return parts.join(' · ');
}

export default function ScheduleCard({ anime }: ScheduleCardProps) {
  const [imgError, setImgError] = useState(false);
  const showPoster = Boolean(anime.poster) && !imgError;

  return (
    <Link
      href={`/anime/${anime.id}`}
      className="group flex flex-col bg-[#19191B] rounded-xl overflow-hidden border border-white/[0.08] hover:border-white/[0.18] transition-colors duration-150"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0E0E10]">
        {showPoster ? (
          <img
            src={anime.poster}
            alt={anime.title}
            loading="lazy"
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full bg-[#141415] border-b border-white/[0.06] flex flex-col items-center justify-center p-4 gap-2">
            <div className="w-14 h-14 rounded-xl bg-[#19191B] border border-white/[0.08] flex items-center justify-center">
              <span className="font-mono text-xl font-medium text-[#A1A1A6]">
                {getInitials(anime.title)}
              </span>
            </div>
            <span className="font-mono text-xs text-[#85858B]">{anime.dayLabel}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-[#141415]/90 border border-white/[0.16] text-[#EDEDEC] flex items-center justify-center">
            <Play className="w-4 h-4 fill-[#EDEDEC] ml-0.5" strokeWidth={1.5} />
          </div>
        </div>
      </div>

      <div className="p-3 flex flex-col justify-between flex-1 gap-1.5">
        <h3 className="text-sm font-medium text-[#EDEDEC] group-hover:text-white line-clamp-2 leading-snug">
          {anime.title}
        </h3>
        <p className="font-mono text-xs tabular-nums text-[#85858B] truncate">
          {formatScheduleMeta(anime)}
        </p>
      </div>
    </Link>
  );
}
