'use client';

import React from 'react';
import Link from 'next/link';
import { CalendarDays, Play } from 'lucide-react';
import { AnimeSummary } from '@/lib/anime/types';

interface HeroBannerProps {
  anime: AnimeSummary;
}

export default function HeroBanner({ anime }: HeroBannerProps) {
  const metaParts: string[] = ['Rilis terbaru', 'Sub Indo'];
  if (anime.episodes) {
    const ep = anime.episodes.trim();
    metaParts.push(/^(ep|episode)\b/i.test(ep) ? ep.replace(/^episode\s+/i, 'EP ') : `EP ${ep}`);
  }
  if (anime.score) metaParts.push(`Skor ${anime.score}`);

  return (
    <section className="relative w-full rounded-2xl overflow-hidden bg-[#19191B] border border-white/[0.08]">
      <div className="grid grid-cols-1 md:grid-cols-12 items-center">
        {/* Left: Text Block */}
        <div className="md:col-span-8 p-6 sm:p-10 space-y-4">
          <p className="font-mono text-xs tabular-nums text-[#85858B]">
            {metaParts.join(' · ')}
          </p>

          <h1 className="text-2xl sm:text-4xl font-medium tracking-[-0.02em] leading-[1.12] text-[#EDEDEC]">
            {anime.title}
          </h1>

          <p className="text-sm sm:text-base text-[#A1A1A6] line-clamp-2 max-w-xl leading-relaxed">
            Streaming episode terbaru subtitle Indonesia dengan pilihan resolusi lengkap dan catatan progres otomatis
          </p>

          <div className="pt-2 flex items-center gap-3 flex-wrap">
            <Link
              href={`/anime/${anime.id}`}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#EDEDEC] hover:bg-white text-[#141415] font-medium text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] active:scale-[0.98] transition-colors duration-150"
            >
              <Play className="w-4 h-4 fill-[#141415]" strokeWidth={1.5} />
              <span>Tonton sekarang</span>
            </Link>

            <Link
              href="/schedule"
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#EDEDEC] font-medium text-sm border border-white/[0.08] active:scale-[0.98] transition-colors duration-150"
            >
              <CalendarDays className="w-4 h-4 text-[#85858B]" strokeWidth={1.5} />
              <span>Jadwal rilis</span>
            </Link>
          </div>
        </div>

        {/* Right: Clean Poster Artwork */}
        <div className="hidden md:flex md:col-span-4 justify-end p-6 sm:p-8">
          <div className="relative aspect-[3/4] w-48 rounded-xl overflow-hidden border border-white/[0.1] bg-[#0E0E10]">
            <img
              src={anime.poster}
              alt={anime.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
