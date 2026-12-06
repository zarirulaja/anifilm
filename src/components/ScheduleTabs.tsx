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
      className="flex items-center gap-1 overflow-x-auto pb-2 sm:pb-0 sm:flex-wrap"
    >
      {days.map((day) => {
        const isActive = day.key === activeDay;
        const isToday = day.key === todayKey;

        return (
          <button
            key={day.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectDay(day.key)}
            className={`shrink-0 flex items-center gap-2 h-9 px-3 rounded-lg text-sm font-medium border transition-colors duration-150 ${
              isActive
                ? 'bg-[#232325] text-[#EDEDEC] border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'bg-transparent text-[#A1A1A6] border-transparent hover:bg-[#19191B] hover:text-[#EDEDEC]'
            }`}
          >
            {isToday && (
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#E5484D] shrink-0"
                title="Hari ini"
              />
            )}

            <span>{day.label}</span>

            <span className="font-mono text-xs tabular-nums text-[#85858B]">
              {day.animeList.length}
            </span>
          </button>
        );
      })}
    </div>
  );
}
