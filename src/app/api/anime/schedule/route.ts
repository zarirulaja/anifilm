import { NextRequest, NextResponse } from 'next/server';
import { fetchWajikOngoing, fetchWajikSchedule } from '@/lib/anime/wajik';
import {
  buildOngoingPosterMap,
  normalizeScheduleResponse,
} from '@/lib/anime/adapter';
import { ScheduleResponse } from '@/lib/anime/types';

export const dynamic = 'force-dynamic';

const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_ONGOING_PAGES = 8;

let scheduleCache: { data: ScheduleResponse; expiresAt: number } | null = null;

export async function GET(request: NextRequest) {
  try {
    const forceRefresh = request.nextUrl.searchParams.get('refresh') === '1';

    if (!forceRefresh && scheduleCache && Date.now() < scheduleCache.expiresAt) {
      return NextResponse.json({ success: true, data: scheduleCache.data });
    }

    const [scheduleResult, ongoingPage1] = await Promise.allSettled([
      fetchWajikSchedule(),
      fetchWajikOngoing(1),
    ]);

    if (scheduleResult.status === 'rejected') {
      throw scheduleResult.reason;
    }

    const ongoingResponses: any[] = [];
    if (ongoingPage1.status === 'fulfilled') {
      ongoingResponses.push(ongoingPage1.value);

      const rawTotalPages = Number(ongoingPage1.value?.pagination?.totalPages || 1);
      const totalPages = Math.min(Math.max(Number.isFinite(rawTotalPages) ? rawTotalPages : 1, 1), MAX_ONGOING_PAGES);

      if (totalPages > 1) {
        const restPages = Array.from({ length: totalPages - 1 }, (_, i) => i + 2);
        const restResults = await Promise.allSettled(
          restPages.map((page) => fetchWajikOngoing(page))
        );
        for (const res of restResults) {
          if (res.status === 'fulfilled') {
            ongoingResponses.push(res.value);
          }
        }
      }
    }

    const posterMap = buildOngoingPosterMap(ongoingResponses);
    const normalized = normalizeScheduleResponse(
      scheduleResult.value.raw,
      scheduleResult.value.source,
      posterMap
    );

    scheduleCache = {
      data: normalized,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };

    return NextResponse.json({ success: true, data: normalized });
  } catch (error) {
    console.error('[API Error /api/anime/schedule]:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data jadwal anime' },
      { status: 500 }
    );
  }
}
