import { NextRequest, NextResponse } from 'next/server';
import {
  fetchTMDBDiscoverMovies,
  fetchTMDBNowPlayingMovies,
  fetchTMDBPopularMovies,
  fetchTMDBTopRatedMovies,
  fetchTMDBTrending,
} from '@/lib/movie/tmdb';
import { normalizeMovieList } from '@/lib/movie/adapter';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = Math.max(1, Number(searchParams.get('page') || '1'));
    const category = searchParams.get('category') || 'popular';
    const genre = searchParams.get('genre') || '';

    let raw: any;
    if (genre) {
      const sortBy = category === 'top_rated' ? 'vote_average.desc' : 'popularity.desc';
      raw = await fetchTMDBDiscoverMovies(page, genre, sortBy);
    } else if (category === 'trending') {
      raw = await fetchTMDBTrending('movie', 'week', page);
    } else if (category === 'now_playing') {
      raw = await fetchTMDBNowPlayingMovies(page);
    } else if (category === 'top_rated') {
      raw = await fetchTMDBTopRatedMovies(page);
    } else {
      raw = await fetchTMDBPopularMovies(page);
    }

    const movies = normalizeMovieList(raw, 'movie');
    const totalPages = Math.min(Math.max(Number(raw?.total_pages || 1), 1), 500);

    return NextResponse.json({
      success: true,
      data: { movies, page, totalPages },
    });
  } catch (error) {
    console.error('API Error /api/movie/popular:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memuat daftar film' },
      { status: 500 }
    );
  }
}
