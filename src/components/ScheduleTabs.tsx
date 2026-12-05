'use client';

import React from 'react';
import { ScheduleDayGroup, ScheduleDayKey } from '@/lib/anime/types';

interface ScheduleTabsProps {
  days: ScheduleDayGroup[];
  activeDay: ScheduleDayKey;
  todayKey: ScheduleDayKey | null;
  onSelectDay: (day: ScheduleDayKey) => void;
}

export default function ScheduleTabs({
  days,
  activeDay,
  todayKey,
  onSelectDay,
}: ScheduleTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Jadwal hari Senin sampai Minggu"
      className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap"
    >
      {days.map((day) => {
        const isActive = day.key === activeDay;
        const isToday = day.key === todayKey;

        return (
          <button
            key={day.key}
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectDay(day.key)}
            className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all duration-200 ${
              isActive
                ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white border-red-500 shadow-lg shadow-red-600/25'
                : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:bg-slate-800/90 hover:border-slate-700 hover:text-white'
            }`}
          >
            {isToday && (
              <span
                className={`w-2 h-2 rounded-full ${
                  isActive ? 'bg-amber-300 animate-pulse' : 'bg-red-500 animate-pulse'
                }`}
                title="Hari Ini"
              />
            )}

            <span>{day.label}</span>

            {isToday && (
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wide ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-red-500/15 text-red-400 border border-red-500/30'
                }`}
              >
                Hari Ini
              </span>
            )}

            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                isActive
                  ? 'bg-black/25 text-white'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {day.animeList.length}
            </span>
          </button>
        );
      })}
    </div>
  );
}
