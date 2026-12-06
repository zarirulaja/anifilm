'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from '@/components/MovieCard';
import AnimeCardSkeleton from '@/components/AnimeCardSkeleton';
import { MovieSummary } from '@/lib/movie/types';

interface MovieRowProps {
  title: string;
  items: MovieSummary[];
  loading?: boolean;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export default function MovieRow({
  title,
  items,
  loading = false,
  viewAllHref,
  viewAllLabel = 'Lihat semua',
}: MovieRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(320, Math.round(el.clientWidth * 0.75));
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  if (!loading && items.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-medium text-[#EDEDEC] tracking-[-0.01em]">
          {title}
        </h2>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label={`Geser ${title} ke kiri`}
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#19191B] border border-white/[0.08] text-[#A1A1A6] hover:text-[#EDEDEC] hover:bg-[#232325] transition-colors duration-150"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label={`Geser ${title} ke kanan`}
              className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#19191B] border border-white/[0.08] text-[#A1A1A6] hover:text-[#EDEDEC] hover:bg-[#232325] transition-colors duration-150"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="text-xs font-medium text-[#A1A1A6] hover:text-[#EDEDEC] flex items-center gap-1 transition-colors duration-150"
            >
              <span>{viewAllLabel}</span>
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          )}
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-2 scroll-smooth snap-x"
      >
        {loading
          ? Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="w-40 sm:w-44 md:w-48 shrink-0 snap-start">
                <AnimeCardSkeleton />
              </div>
            ))
          : items.map((movie) => (
              <div
                key={`${movie.type}-${movie.id}`}
                className="w-40 sm:w-44 md:w-48 shrink-0 snap-start"
              >
                <MovieCard movie={movie} />
              </div>
            ))}
      </div>
    </section>
  );
}
