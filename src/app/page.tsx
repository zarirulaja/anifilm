'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, AlertCircle } from 'lucide-react';
import HeroBanner from '@/components/HeroBanner';
import AnimeCard from '@/components/AnimeCard';
import AnimeCardSkeleton from '@/components/AnimeCardSkeleton';
import ContinueWatchingCard from '@/components/ContinueWatchingCard';
import MovieHeroCarousel from '@/components/MovieHeroCarousel';
import MovieRow from '@/components/MovieRow';
import { AnimeSummary, WatchProgressItem } from '@/lib/anime/types';
import { MovieSummary } from '@/lib/movie/types';
import { useMediaMode } from '@/context/MediaModeContext';
import { getWatchHistory } from '@/lib/storage/historyStorage';

export default function HomePage() {
  const { mode } = useMediaMode();

  // Anime state
  const [ongoingList, setOngoingList] = useState<AnimeSummary[]>([]);
  const [completedList, setCompletedList] = useState<AnimeSummary[]>([]);

  // Movie state
  const [trendingMovies, setTrendingMovies] = useState<MovieSummary[]>([]);
  const [nowPlayingMovies, setNowPlayingMovies] = useState<MovieSummary[]>([]);
  const [popularMovies, setPopularMovies] = useState<MovieSummary[]>([]);
  const [topRatedMovies, setTopRatedMovies] = useState<MovieSummary[]>([]);
  const [popularSeries, setPopularSeries] = useState<MovieSummary[]>([]);

  // History & loading state
  const [continueWatchingList, setContinueWatchingList] = useState<WatchProgressItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshHistory = () => {
    const filtered = getWatchHistory(mode);
    setContinueWatchingList(filtered.slice(0, 4));
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        if (mode === 'anime') {
          const homeRes = await fetch('/api/anime/home');
          const homeData = await homeRes.json();
          if (homeData.success && homeData.data) {
            setOngoingList(homeData.data.ongoing || homeData.data.ongoingAnime || []);
            setCompletedList(homeData.data.completed || homeData.data.completedAnime || []);
          } else {
            setError(homeData.error || 'Gagal memuat data anime');
          }
        } else {
          const movieRes = await fetch('/api/movie/home');
          const movieData = await movieRes.json();
          if (movieData.success && movieData.data) {
            setTrendingMovies(movieData.data.trending || []);
            setNowPlayingMovies(movieData.data.nowPlaying || []);
            setPopularMovies(movieData.data.popularMovies || []);
            setTopRatedMovies(movieData.data.topRatedMovies || []);
            setPopularSeries(movieData.data.popularSeries || []);
          } else {
            setError(movieData.error || 'Gagal memuat data film dan series');
          }
        }

        refreshHistory();
      } catch (err) {
        console.error('Home Page load error:', err);
        setError(
          mode === 'anime'
            ? 'Layanan anime sedang tidak tersedia'
            : 'Layanan film dan series sedang tidak tersedia'
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();

    const handleHistoryUpdate = () => refreshHistory();
    window.addEventListener('watch-history-updated', handleHistoryUpdate);
    return () => window.removeEventListener('watch-history-updated', handleHistoryUpdate);
  }, [mode]);

  const heroAnime = ongoingList.length > 0 ? ongoingList[0] : null;
  const movieHeroItems = trendingMovies.length > 0 ? trendingMovies : popularMovies;

  return (
    <div className="space-y-12">
      {error && (
        <div className="p-4 rounded-xl bg-[#19191B] border border-white/[0.1] border-l-[3px] border-l-[#E5484D] text-[#EDEDEC] flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-[#E5484D] shrink-0" strokeWidth={1.5} />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {mode === 'anime' ? (
        <>
          {loading ? (
            <div className="w-full h-80 rounded-2xl skeleton" />
          ) : heroAnime ? (
            <HeroBanner anime={heroAnime} />
          ) : null}

          {continueWatchingList.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-medium text-[#EDEDEC] tracking-[-0.01em]">
                  Lanjutkan menonton
                </h2>
                <Link
                  href="/history"
                  className="text-xs font-medium text-[#A1A1A6] hover:text-[#EDEDEC] flex items-center gap-1 transition-colors duration-150"
                >
                  <span>Lihat semua</span>
                  <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {continueWatchingList.map((item) => (
                  <ContinueWatchingCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-medium text-[#EDEDEC] tracking-[-0.01em]">
                Anime ongoing
              </h2>
              <Link
                href="/ongoing"
                className="text-xs font-medium text-[#A1A1A6] hover:text-[#EDEDEC] flex items-center gap-1 transition-colors duration-150"
              >
                <span>Lihat semua</span>
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {loading
                ? Array.from({ length: 12 }).map((_, i) => <AnimeCardSkeleton key={i} />)
                : ongoingList.slice(0, 12).map((anime) => (
                    <AnimeCard key={anime.id} anime={anime} />
                  ))}
            </div>
          </section>

          {completedList.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-medium text-[#EDEDEC] tracking-[-0.01em]">
                  Anime tamat
                </h2>
                <Link
                  href="/completed"
                  className="text-xs font-medium text-[#A1A1A6] hover:text-[#EDEDEC] flex items-center gap-1 transition-colors duration-150"
                >
                  <span>Lihat semua</span>
                  <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {loading
                  ? Array.from({ length: 6 }).map((_, i) => <AnimeCardSkeleton key={i} />)
                  : completedList.slice(0, 6).map((anime) => (
                      <AnimeCard key={anime.id} anime={anime} />
                    ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <>
          {loading ? (
            <div className="w-full h-[400px] sm:h-[460px] rounded-2xl skeleton" />
          ) : (
            <MovieHeroCarousel items={movieHeroItems} />
          )}

          {continueWatchingList.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-medium text-[#EDEDEC] tracking-[-0.01em]">
                  Lanjutkan menonton
                </h2>
                <Link
                  href="/history"
                  className="text-xs font-medium text-[#A1A1A6] hover:text-[#EDEDEC] flex items-center gap-1 transition-colors duration-150"
                >
                  <span>Lihat semua</span>
                  <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {continueWatchingList.map((item) => (
                  <ContinueWatchingCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}

          <MovieRow
            title="Trending minggu ini"
            items={trendingMovies}
            loading={loading}
          />

          <MovieRow
            title="Tayang di bioskop"
            items={nowPlayingMovies}
            loading={loading}
            viewAllHref="/movies?category=now_playing"
            viewAllLabel="Lihat semua"
          />

          <MovieRow
            title="Film populer"
            items={popularMovies}
            loading={loading}
            viewAllHref="/movies"
            viewAllLabel="Semua film"
          />

          <MovieRow
            title="Series dan drama"
            items={popularSeries}
            loading={loading}
            viewAllHref="/series"
            viewAllLabel="Semua series"
          />

          <MovieRow
            title="Rating tertinggi"
            items={topRatedMovies}
            loading={loading}
            viewAllHref="/movies?category=top_rated"
            viewAllLabel="Lihat semua"
          />
        </>
      )}
    </div>
  );
}
