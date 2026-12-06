'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  CalendarDays,
  RefreshCw,
  Search,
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
      setError('Gagal terhubung ke layanan jadwal');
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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#EDEDEC]">
            Jadwal rilis anime
          </h1>
          <p className="text-sm text-[#A1A1A6]">
            Jadwal tayang anime ongoing dari Senin sampai Minggu
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter judul"
            className="w-full h-9 bg-[#19191B] text-sm text-[#EDEDEC] placeholder-[#85858B] rounded-lg pl-9 pr-8 border border-white/[0.08] focus:outline-none focus:border-white/[0.25] transition-colors duration-150"
          />
          <Search
            className="w-4 h-4 text-[#85858B] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.5}
          />
          {filterQuery && (
            <button
              type="button"
              onClick={() => setFilterQuery('')}
              aria-label="Hapus filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#85858B] hover:text-[#EDEDEC]"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#19191B] border border-white/[0.1] border-l-[3px] border-l-[#E5484D] text-[#EDEDEC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-4 h-4 text-[#E5484D] shrink-0" strokeWidth={1.5} />
            <p className="text-sm">{error}</p>
          </div>
          <button
            type="button"
            onClick={loadSchedule}
            className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#EDEDEC] text-xs font-medium border border-white/[0.08] transition-colors duration-150 shrink-0 self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Coba lagi</span>
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-9 w-24 rounded-lg skeleton shrink-0" />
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

      {!loading && activeGroup && (
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs tabular-nums text-[#85858B]">
          <span>
            {filteredAnimeList.length} anime · {activeGroup.label}
            {filterQuery.trim() ? ` · Filter "${filterQuery.trim()}"` : ''}
          </span>
          {source && <span className="capitalize">Sumber: {source}</span>}
        </div>
      )}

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
        <div className="py-16 px-6 rounded-xl bg-[#19191B] border border-white/[0.08] text-center space-y-2">
          <CalendarDays
            className="w-6 h-6 text-[#85858B] mx-auto"
            strokeWidth={1.5}
          />
          <h2 className="text-base font-medium text-[#EDEDEC]">
            {filterQuery.trim()
              ? 'Tidak ada judul yang cocok'
              : `Belum ada jadwal anime di hari ${activeGroup?.label || activeDay}`}
          </h2>
          <p className="text-sm text-[#A1A1A6] max-w-md mx-auto">
            {filterQuery.trim()
              ? `Tidak ditemukan anime dengan kata kunci "${filterQuery.trim()}" pada hari ${activeGroup?.label || activeDay}`
              : 'Pilih hari lain di atas untuk melihat daftar anime minggu ini'}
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
          <div className="h-16 w-72 rounded-xl skeleton" />
          <div className="flex gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="h-9 w-24 rounded-lg skeleton" />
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
