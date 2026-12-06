import { NextRequest, NextResponse } from 'next/server';
import {
  fetchTMDBDiscoverSeries,
  fetchTMDBOnTheAirSeries,
  fetchTMDBPopularSeries,
  fetchTMDBTopRatedSeries,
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
      raw = await fetchTMDBDiscoverSeries(page, genre, sortBy);
    } else if (category === 'trending') {
      raw = await fetchTMDBTrending('tv', 'week', page);
    } else if (category === 'on_the_air') {
      raw = await fetchTMDBOnTheAirSeries(page);
    } else if (category === 'top_rated') {
      raw = await fetchTMDBTopRatedSeries(page);
    } else {
      raw = await fetchTMDBPopularSeries(page);
    }

    const movies = normalizeMovieList(raw, 'series');
    const totalPages = Math.min(Math.max(Number(raw?.total_pages || 1), 1), 500);

    return NextResponse.json({
      success: true,
      data: { movies, page, totalPages },
    });
  } catch (error) {
    console.error('API Error /api/movie/series:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memuat daftar series' },
      { status: 500 }
    );
  }
}
