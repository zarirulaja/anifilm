'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { MovieSummary } from '@/lib/movie/types';

interface MovieHeroCarouselProps {
  items: MovieSummary[];
}

export default function MovieHeroCarousel({ items }: MovieHeroCarouselProps) {
  const slides = useMemo(() => {
    const withBackdrop = items.filter((item) => Boolean(item.backdrop));
    return (withBackdrop.length > 0 ? withBackdrop : items).slice(0, 6);
  }, [items]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  useEffect(() => {
    if (activeIndex >= slides.length) setActiveIndex(0);
  }, [slides.length, activeIndex]);

  if (slides.length === 0) return null;

  const current = slides[activeIndex];
  const href =
    current.type === 'series'
      ? `/movie/${current.id}?type=series`
      : `/movie/${current.id}`;
  const releaseYear = current.releaseDate
    ? String(current.releaseDate).slice(0, 4)
    : null;

  const metaParts: string[] = [
    `${String(activeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`,
    current.type === 'series' ? 'Series' : 'Film',
  ];
  if (releaseYear) metaParts.push(releaseYear);
  if (current.rating) metaParts.push(`Skor ${current.rating}`);

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full min-h-[400px] sm:min-h-[460px] rounded-2xl overflow-hidden bg-[#141415] border border-white/[0.08]"
    >
      {/* Widescreen Backdrop */}
      <div className="absolute inset-0">
        <img
          key={current.id}
          src={current.backdrop || current.poster}
          alt={current.title}
          className="w-full h-full object-cover object-center transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141415] via-[#141415]/80 to-[#141415]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141415] via-transparent to-[#141415]/30" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-end min-h-[400px] sm:min-h-[460px] p-6 sm:p-10 lg:p-12">
        <div className="max-w-2xl space-y-4">
          <p className="font-mono text-xs tabular-nums text-[#A1A1A6]">
            {metaParts.join(' · ')}
          </p>

          <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.06] text-[#EDEDEC]">
            {current.title}
          </h1>

          <p className="text-sm sm:text-base text-[#A1A1A6] line-clamp-3 leading-relaxed max-w-xl">
            {current.overview ||
              'Saksikan tayangan film dan serial pilihan dengan kualitas HD serta dukungan subtitle Indonesia'}
          </p>

          <div className="flex items-center gap-3 pt-2 flex-wrap">
            <Link
              href={href}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#EDEDEC] hover:bg-white text-[#141415] font-medium text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] active:scale-[0.98] transition-colors duration-150"
            >
              <Play className="w-4 h-4 fill-[#141415]" strokeWidth={1.5} />
              <span>Tonton sekarang</span>
            </Link>

            <Link
              href={current.type === 'series' ? '/series' : '/movies'}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#232325]/90 hover:bg-[#2B2B2F] text-[#EDEDEC] font-medium text-sm border border-white/[0.08] active:scale-[0.98] transition-colors duration-150"
            >
              <span>{current.type === 'series' ? 'Jelajahi series' : 'Jelajahi film'}</span>
            </Link>
          </div>
        </div>

        {/* Slide Controls */}
        {slides.length > 1 && (
          <div className="flex items-center justify-between pt-6">
            <div className="flex items-center gap-2">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Slide ${idx + 1}: ${s.title}`}
                  className={`h-1.5 rounded-full transition-colors duration-150 ${
                    idx === activeIndex
                      ? 'w-8 bg-[#5B8DEF]'
                      : 'w-2.5 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Slide sebelumnya"
                className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#19191B]/90 hover:bg-[#232325] text-[#EDEDEC] border border-white/[0.08] transition-colors duration-150"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Slide berikutnya"
                className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#19191B]/90 hover:bg-[#232325] text-[#EDEDEC] border border-white/[0.08] transition-colors duration-150"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
