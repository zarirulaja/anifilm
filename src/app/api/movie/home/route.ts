import { NextResponse } from 'next/server';
import {
  fetchTMDBNowPlayingMovies,
  fetchTMDBPopularMovies,
  fetchTMDBPopularSeries,
  fetchTMDBTopRatedMovies,
  fetchTMDBTrending,
} from '@/lib/movie/tmdb';
import { normalizeMovieList } from '@/lib/movie/adapter';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [
      trendingRaw,
      nowPlayingRaw,
      popularMoviesRaw,
      topRatedMoviesRaw,
      popularSeriesRaw,
    ] = await Promise.allSettled([
      fetchTMDBTrending('all', 'week', 1),
      fetchTMDBNowPlayingMovies(1),
      fetchTMDBPopularMovies(1),
      fetchTMDBTopRatedMovies(1),
      fetchTMDBPopularSeries(1),
    ]);

    const trending =
      trendingRaw.status === 'fulfilled' ? normalizeMovieList(trendingRaw.value) : [];
    const nowPlaying =
      nowPlayingRaw.status === 'fulfilled'
        ? normalizeMovieList(nowPlayingRaw.value, 'movie')
        : [];
    const popularMovies =
      popularMoviesRaw.status === 'fulfilled'
        ? normalizeMovieList(popularMoviesRaw.value, 'movie')
        : [];
    const topRatedMovies =
      topRatedMoviesRaw.status === 'fulfilled'
        ? normalizeMovieList(topRatedMoviesRaw.value, 'movie')
        : [];
    const popularSeries =
      popularSeriesRaw.status === 'fulfilled'
        ? normalizeMovieList(popularSeriesRaw.value, 'series')
        : [];

    return NextResponse.json({
      success: true,
      data: {
        trending,
        nowPlaying,
        popularMovies,
        topRatedMovies,
        popularSeries,
      },
    });
  } catch (error) {
    console.error('API Error /api/movie/home:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memuat data film & series' },
      { status: 500 }
    );
  }
}
