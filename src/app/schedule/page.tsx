'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  CalendarDays,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import AnimeCardSkeleton from '@/components/AnimeCardSkeleton';
import ScheduleCard from '@/components/ScheduleCard';
import ScheduleTabs from '@/components/ScheduleTabs';
import {
  ScheduleDayGroup,
  ScheduleDayKey,
  ScheduleResponse,
} from '@/lib/anime/types';

const VALID_DAY_KEYS: ScheduleDayKey[] = [
  'senin',
  'selasa',
  'rabu',
  'kamis',
  'jumat',
  'sabtu',
  'minggu',
  'random',
];

const JS_DAY_TO_KEY: ScheduleDayKey[] = [
  'minggu',
  'senin',
  'selasa',
  'rabu',
  'kamis',
  'jumat',
  'sabtu',
];

function isValidDayKey(value: string | null): value is ScheduleDayKey {
  if (!value) return false;
  return VALID_DAY_KEYS.includes(value as ScheduleDayKey);
}

function ScheduleContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dayParam = searchParams.get('day')?.toLowerCase() ?? null;

  const [todayKey, setTodayKey] = useState<ScheduleDayKey | null>(null);
  const [days, setDays] = useState<ScheduleDayGroup[]>([]);
  const [source, setSource] = useState<'otakudesu' | 'oploverz' | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');

  useEffect(() => {
    const jsDay = new Date().getDay();
    setTodayKey(JS_DAY_TO_KEY[jsDay] || 'senin');
  }, []);

  const loadSchedule = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/anime/schedule');
      const json = await res.json();
      if (json.success && json.data) {
        const data = json.data as ScheduleResponse;
        setDays(data.days || []);
        setSource(data.source || null);
      } else {
        setError(json.error || 'Gagal memuat jadwal rilis anime');
      }
    } catch (err) {
      console.error('Schedule page error:', err);
      setError('Gagal menghubungkan ke Wajik API. Pastikan server berjalan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  const activeDay: ScheduleDayKey = useMemo(() => {
    if (isValidDayKey(dayParam)) {
      if (days.length === 0 || days.some((d) => d.key === dayParam)) {
        return dayParam;
      }
    }
    return todayKey || 'senin';
  }, [dayParam, days, todayKey]);

  const handleSelectDay = (day: ScheduleDayKey) => {
    router.replace(`/schedule?day=${day}`, { scroll: false });
  };

  const activeGroup = useMemo(
    () => days.find((d) => d.key === activeDay) || days[0],
    [days, activeDay]
  );

  const filteredAnimeList = useMemo(() => {
    const list = activeGroup?.animeList || [];
    const q = filterQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => item.title.toLowerCase().includes(q));
  }, [activeGroup, filterQuery]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2.5">
            <CalendarDays className="w-7 h-7 text-red-500" />
            <span>Jadwal Rilis Anime</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Pantau jadwal tayang anime ongoing dari hari Senin sampai Minggu.
          </p>
        </div>

        {/* Quick Filter Input */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter judul di hari ini..."
            className="w-full bg-slate-900/90 text-xs sm:text-sm text-slate-200 placeholder-slate-400 rounded-xl pl-9 pr-8 py-2.5 border border-slate-800 focus:outline-none focus:border-red-500/60 transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          {filterQuery && (
            <button
              type="button"
              onClick={() => setFilterQuery('')}
              aria-label="Hapus filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-950/80 border border-red-500/40 text-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
          <button
            type="button"
            onClick={loadSchedule}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors shrink-0 self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Coba Lagi</span>
          </button>
        </div>
      )}

      {/* Day Tabs */}
      {loading ? (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-10 w-24 rounded-2xl skeleton shrink-0" />
          ))}
        </div>
      ) : days.length > 0 ? (
        <ScheduleTabs
          days={days}
          activeDay={activeDay}
          todayKey={todayKey}
          onSelectDay={handleSelectDay}
        />
      ) : null}

      {/* Active Day Meta Bar */}
      {!loading && activeGroup && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>
              Menampilkan{' '}
              <strong className="text-white">{filteredAnimeList.length}</strong>{' '}
              anime untuk hari{' '}
              <strong className="text-red-400">{activeGroup.label}</strong>
              {filterQuery.trim() ? ` (filter: "${filterQuery.trim()}")` : ''}
            </span>
          </div>

          {source && (
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-medium text-slate-400">
              Sumber: <strong className="text-slate-200 capitalize">{source}</strong>
            </span>
          )}
        </div>
      )}

      {/* Anime Grid / Loading / Empty State */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <AnimeCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredAnimeList.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredAnimeList.map((anime) => (
            <ScheduleCard key={anime.id} anime={anime} />
          ))}
        </div>
      ) : !error ? (
        <div className="py-16 px-6 rounded-3xl bg-slate-900/50 border border-slate-800/80 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto">
            <CalendarDays className="w-6 h-6 text-slate-400" />
          </div>
          <h2 className="text-base font-bold text-white">
            {filterQuery.trim()
              ? 'Tidak ada judul yang cocok'
              : `Belum ada jadwal anime di hari ${activeGroup?.label || activeDay}`}
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {filterQuery.trim()
              ? `Tidak ditemukan anime dengan kata kunci "${filterQuery.trim()}" pada hari ${activeGroup?.label || activeDay}.`
              : 'Coba pilih tab hari lain di atas untuk melihat daftar anime yang tayang minggu ini.'}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default function SchedulePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-8">
          <div className="h-16 w-72 rounded-2xl skeleton" />
          <div className="flex gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-10 w-24 rounded-2xl skeleton" />
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <AnimeCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ScheduleContent />
    </Suspense>
  );
}
