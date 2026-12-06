'use client';

import React from 'react';
import { Flame, Film } from 'lucide-react';
import { useMediaMode } from '@/context/MediaModeContext';

export default function ModeSwitcher() {
  const { mode, setMode } = useMediaMode();

  return (
    <div className="flex items-center p-1 bg-[#19191B] rounded-[10px] border border-white/[0.08] shrink-0">
      <button
        type="button"
        onClick={() => setMode('anime')}
        className={`flex items-center gap-2 h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
          mode === 'anime'
            ? 'bg-[#232325] text-[#EDEDEC] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
            : 'text-[#85858B] hover:text-[#EDEDEC]'
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            mode === 'anime' ? 'bg-[#E5484D]' : 'bg-[#85858B]/40'
          }`}
        />
        <Flame className="w-4 h-4 shrink-0" strokeWidth={1.5} />
        <span>Anime</span>
      </button>

      <button
        type="button"
        onClick={() => setMode('movie')}
        className={`flex items-center gap-2 h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
          mode === 'movie'
            ? 'bg-[#232325] text-[#EDEDEC] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
            : 'text-[#85858B] hover:text-[#EDEDEC]'
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            mode === 'movie' ? 'bg-[#5B8DEF]' : 'bg-[#85858B]/40'
          }`}
        />
        <Film className="w-4 h-4 shrink-0" strokeWidth={1.5} />
        <span>Film &amp; Series</span>
      </button>
    </div>
  );
}
