import { NextRequest, NextResponse } from 'next/server';
import { fetchTMDBSeriesSeason } from '@/lib/movie/tmdb';
import { normalizeSeriesSeason } from '@/lib/movie/adapter';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; seasonNumber: string } }
) {
  try {
    const seriesId = params.id;
    const seasonNumber = Math.max(0, Number(params.seasonNumber) || 1);

    if (!seriesId) {
      return NextResponse.json({ success: false, error: 'Series ID required' }, { status: 400 });
    }

    const raw = await fetchTMDBSeriesSeason(seriesId, seasonNumber);
    const normalized = normalizeSeriesSeason(raw, seasonNumber);

    return NextResponse.json({ success: true, data: normalized });
  } catch (error) {
    console.error(
      `API Error /api/movie/${params.id}/season/${params.seasonNumber}:`,
      error
    );
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil daftar episode season' },
      { status: 500 }
    );
  }
}
