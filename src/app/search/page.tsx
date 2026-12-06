'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, AlertCircle, Film } from 'lucide-react';
import AnimeCard from '@/components/AnimeCard';
import MovieCard from '@/components/MovieCard';
import AnimeCardSkeleton from '@/components/AnimeCardSkeleton';
import { AnimeSummary } from '@/lib/anime/types';
import { MovieSummary } from '@/lib/movie/types';
import { useMediaMode } from '@/context/MediaModeContext';

function SearchContent() {
  const { mode } = useMediaMode();
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [animeResults, setAnimeResults] = useState<AnimeSummary[]>([]);
  const [movieResults, setMovieResults] = useState<MovieSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
    if (initialQuery.trim()) {
      executeSearch(initialQuery.trim());
    } else {
      setAnimeResults([]);
      setMovieResults([]);
      setHasSearched(false);
    }
  }, [initialQuery, mode]);

  const executeSearch = async (q: string) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      if (mode === 'anime') {
        const res = await fetch(`/api/anime/search?q=${encodeURIComponent(q)}`);
        const json = await res.json();
        if (json.success) {
          setAnimeResults(json.data.animeList || []);
        } else {
          setError(json.error || 'Gagal mencari anime');
        }
      } else {
        const res = await fetch(`/api/movie/search?q=${encodeURIComponent(q)}`);
        const json = await res.json();
        if (json.success) {
          setMovieResults(json.data.movies || []);
        } else {
          setError(json.error || 'Gagal mencari film');
        }
      }
    } catch (err) {
      console.error('Search error:', err);
      setError('Gagal terhubung ke layanan pencarian');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const totalCount = mode === 'anime' ? animeResults.length : movieResults.length;

  return (
    <div className="space-y-8">
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#EDEDEC]">
            Pencarian {mode === 'anime' ? 'anime' : 'film dan series'}
          </h1>
          <p className="text-sm text-[#A1A1A6]">
            {mode === 'anime'
              ? 'Cari judul anime dari katalog Otakudesu'
              : 'Cari judul film dan serial TV'}
          </p>
        </div>

        <form onSubmit={handleSearchFormSubmit} className="relative w-full">
          <input
            type="text"
            placeholder={
              mode === 'anime' ? 'Cari judul anime' : 'Cari judul film atau series'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-11 bg-[#19191B] text-sm text-[#EDEDEC] placeholder-[#85858B] rounded-lg pl-9 pr-24 border border-white/[0.08] focus:outline-none focus:border-white/[0.25] transition-colors duration-150"
          />
          <Search
            className="w-4 h-4 text-[#85858B] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.5}
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 px-4 rounded-md bg-[#EDEDEC] hover:bg-white text-[#141415] font-medium text-xs transition-colors duration-150"
          >
            Cari
          </button>
        </form>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#19191B] border border-white/[0.1] border-l-[3px] border-l-[#E5484D] text-[#EDEDEC] flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-[#E5484D] shrink-0" strokeWidth={1.5} />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {hasSearched && !loading && (
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <h2 className="text-base font-medium text-[#EDEDEC]">
            Hasil untuk &ldquo;{initialQuery}&rdquo;
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#85858B]">
            {totalCount} hasil
          </span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <AnimeCardSkeleton key={i} />
          ))}
        </div>
      ) : mode === 'anime' ? (
        animeResults.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {animeResults.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>
        ) : hasSearched ? (
          <div className="py-16 px-6 rounded-xl bg-[#19191B] border border-white/[0.08] text-center space-y-2">
            <Film className="w-6 h-6 text-[#85858B] mx-auto" strokeWidth={1.5} />
            <h3 className="text-base font-medium text-[#EDEDEC]">Anime tidak ditemukan</h3>
          </div>
        ) : null
      ) : movieResults.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {movieResults.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : hasSearched ? (
        <div className="py-16 px-6 rounded-xl bg-[#19191B] border border-white/[0.08] text-center space-y-2">
          <Film className="w-6 h-6 text-[#85858B] mx-auto" strokeWidth={1.5} />
          <h3 className="text-base font-medium text-[#EDEDEC]">Film tidak ditemukan</h3>
        </div>
      ) : null}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <AnimeCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
