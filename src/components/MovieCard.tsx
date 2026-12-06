'use client';

import React from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { MovieSummary } from '@/lib/movie/types';

interface MovieCardProps {
  movie: MovieSummary;
}

export default function MovieCard({ movie }: MovieCardProps) {
  const href =
    movie.type === 'series'
      ? `/movie/${movie.id}?type=series`
      : `/movie/${movie.id}`;
  const releaseYear = movie.releaseDate
    ? String(movie.releaseDate).slice(0, 4)
    : null;

  const metaParts: string[] = [movie.type === 'series' ? 'Series' : 'Film'];
  if (releaseYear) metaParts.push(releaseYear);
  if (movie.rating) metaParts.push(movie.rating);

  return (
    <Link
      href={href}
      className="group flex flex-col bg-[#19191B] rounded-xl overflow-hidden border border-white/[0.08] hover:border-white/[0.18] transition-colors duration-150"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0E0E10]">
        <img
          src={movie.poster}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80';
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
          {movie.title}
        </h3>
        <p className="font-mono text-xs tabular-nums text-[#85858B] truncate">
          {metaParts.join(' · ')}
        </p>
      </div>
    </Link>
  );
}
