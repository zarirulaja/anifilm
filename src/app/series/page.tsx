'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Tv, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from '@/components/MovieCard';
import AnimeCardSkeleton from '@/components/AnimeCardSkeleton';
import { MovieGenreOption, MovieSummary } from '@/lib/movie/types';

const CATEGORIES = [
  { id: 'popular', label: 'Populer' },
  { id: 'trending', label: 'Trending' },
  { id: 'on_the_air', label: 'Sedang tayang' },
  { id: 'top_rated', label: 'Top rated' },
];

const SERIES_GENRES: MovieGenreOption[] = [
  { id: 0, name: 'Semua genre' },
  { id: 10759, name: 'Action & Adventure' },
  { id: 16, name: 'Animasi' },
  { id: 35, name: 'Komedi' },
  { id: 80, name: 'Kriminal' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Keluarga' },
  { id: 9648, name: 'Misteri' },
  { id: 10765, name: 'Sci-Fi & Fantasy' },
];

function SeriesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const category = searchParams.get('category') || 'popular';
  const genre = searchParams.get('genre') || '';
  const page = Math.max(1, Number(searchParams.get('page') || '1') || 1);

  const [seriesList, setSeriesList] = useState<MovieSummary[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSeries() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          category,
        });
        if (genre) params.set('genre', genre);

        const res = await fetch(`/api/movie/series?${params.toString()}`);
        const json = await res.json();
        if (json.success) {
          setSeriesList(json.data.movies || []);
          setTotalPages(json.data.totalPages || 1);
        } else {
          setError(json.error || 'Gagal memuat daftar series');
        }
      } catch (err) {
        console.error('Series fetch error:', err);
        setError('Gagal terhubung ke layanan series');
      } finally {
        setLoading(false);
      }
    }

    loadSeries();
  }, [page, category, genre]);

  const updateQuery = (next: { category?: string; genre?: string; page?: number }) => {
    const params = new URLSearchParams();
    const c = next.category ?? category;
    const g = next.genre !== undefined ? next.genre : genre;
    const p = next.page ?? 1;
    if (c && c !== 'popular') params.set('category', c);
    if (g) params.set('genre', g);
    if (p > 1) params.set('page', String(p));
    const qs = params.toString();
    router.push(`/series${qs ? `?${qs}` : ''}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#EDEDEC]">
            Series dan drama
          </h1>
          <p className="text-sm text-[#A1A1A6]">
            Serial TV dan drama dengan pemilih season serta episode
          </p>
        </div>

        <div className="flex items-center gap-1 flex-wrap">
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => updateQuery({ category: c.id, page: 1 })}
                className={`flex items-center gap-2 h-9 px-3 rounded-lg text-sm font-medium border transition-colors duration-150 ${
                  active
                    ? 'bg-[#232325] text-[#EDEDEC] border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'bg-transparent text-[#A1A1A6] border-transparent hover:bg-[#19191B] hover:text-[#EDEDEC]'
                }`}
              >
                {active && <span className="w-1.5 h-1.5 rounded-full bg-[#5B8DEF]" />}
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap">
        {SERIES_GENRES.map((g) => {
          const gVal = g.id === 0 ? '' : String(g.id);
          const active = genre === gVal;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => updateQuery({ genre: gVal, page: 1 })}
              className={`shrink-0 h-8 px-3 rounded-md text-xs font-medium border transition-colors duration-150 ${
                active
                  ? 'bg-[#EDEDEC] text-[#141415] border-[#EDEDEC]'
                  : 'bg-[#19191B] text-[#A1A1A6] border-white/[0.08] hover:text-[#EDEDEC] hover:bg-[#232325]'
              }`}
            >
              {g.name}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#19191B] border border-white/[0.1] border-l-[3px] border-l-[#E5484D] text-[#EDEDEC] flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-[#E5484D] shrink-0" strokeWidth={1.5} />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {loading
          ? Array.from({ length: 18 }).map((_, i) => <AnimeCardSkeleton key={i} />)
          : seriesList.map((item) => <MovieCard key={item.id} movie={item} />)}
      </div>

      {!loading && seriesList.length === 0 && !error && (
        <div className="py-16 px-6 rounded-xl bg-[#19191B] border border-white/[0.08] text-center space-y-2">
          <Tv className="w-6 h-6 text-[#85858B] mx-auto" strokeWidth={1.5} />
          <h3 className="text-base font-medium text-[#EDEDEC]">Tidak ada series yang ditemukan</h3>
        </div>
      )}

      <div className="flex items-center justify-center gap-3 pt-4">
        <button
          type="button"
          onClick={() => {
            updateQuery({ page: Math.max(1, page - 1) });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          disabled={page <= 1 || loading}
          className="flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#19191B] border border-white/[0.08] text-xs font-medium text-[#EDEDEC] hover:bg-[#232325] disabled:opacity-40 transition-colors duration-150"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Sebelumnya</span>
        </button>

        <span className="h-9 px-4 flex items-center rounded-lg bg-[#0E0E10] font-mono text-xs tabular-nums text-[#85858B] border border-white/[0.08]">
          Halaman {page} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => {
            updateQuery({ page: Math.min(totalPages, page + 1) });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          disabled={loading || page >= totalPages || seriesList.length === 0}
          className="flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#19191B] border border-white/[0.08] text-xs font-medium text-[#EDEDEC] hover:bg-[#232325] disabled:opacity-40 transition-colors duration-150"
        >
          <span>Selanjutnya</span>
          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

export default function SeriesPage() {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 18 }).map((_, i) => (
            <AnimeCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <SeriesContent />
    </Suspense>
  );
}
