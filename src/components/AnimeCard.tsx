'use client';

import React from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { AnimeSummary } from '@/lib/anime/types';

interface AnimeCardProps {
  anime: AnimeSummary;
}

function formatAnimeMeta(anime: AnimeSummary): string {
  const parts: string[] = [];
  if (anime.episodes) {
    const ep = anime.episodes.trim();
    parts.push(/^(ep|episode)\b/i.test(ep) ? ep.replace(/^episode\s+/i, 'EP ') : `EP ${ep}`);
  }
  if (anime.score) parts.push(anime.score);
  if (anime.releaseDay) parts.push(anime.releaseDay);
  else if (anime.status && !anime.episodes) parts.push(anime.status);
  return parts.join(' · ') || 'Sub Indo';
}

export default function AnimeCard({ anime }: AnimeCardProps) {
  return (
    <Link
      href={`/anime/${anime.id}`}
      className="group flex flex-col bg-[#19191B] rounded-xl overflow-hidden border border-white/[0.08] hover:border-white/[0.18] transition-colors duration-150"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0E0E10]">
        <img
          src={anime.poster}
          alt={anime.title}
          loading="lazy"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&q=80';
          }}
        />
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
          {formatAnimeMeta(anime)}
        </p>
      </div>
    </Link>
  );
}
