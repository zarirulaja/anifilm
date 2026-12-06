'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Play, Search, CheckCircle2 } from 'lucide-react';
import { EpisodeSummary } from '@/lib/anime/types';

interface EpisodeListProps {
  animeId: string;
  episodes: EpisodeSummary[];
  watchedEpisodeIds?: string[];
}

export default function EpisodeList({
  animeId,
  episodes,
  watchedEpisodeIds = [],
}: EpisodeListProps) {
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedBatchIndex, setSelectedBatchIndex] = useState(0);

  const BATCH_SIZE = 50;
  const totalBatches = Math.ceil(episodes.length / BATCH_SIZE);
  const batches = Array.from({ length: totalBatches }).map((_, idx) => {
    const start = idx * BATCH_SIZE + 1;
    const end = Math.min((idx + 1) * BATCH_SIZE, episodes.length);
    return { start, end, label: `${start}-${end}` };
  });

  const isFiltering = filterQuery.trim().length > 0;

  const displayEpisodes = isFiltering
    ? episodes.filter(
        (ep) =>
          ep.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
          ep.episodeId.toLowerCase().includes(filterQuery.toLowerCase())
      )
    : episodes.slice(
        selectedBatchIndex * BATCH_SIZE,
        (selectedBatchIndex + 1) * BATCH_SIZE
      );

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#19191B] p-4 rounded-xl border border-white/[0.08]">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-medium text-[#EDEDEC]">Daftar episode</h3>
          <span className="font-mono text-xs tabular-nums text-[#85858B]">
            {episodes.length} episode
          </span>
        </div>

        {episodes.length > 10 && (
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Cari episode"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full h-9 bg-[#141415] text-sm text-[#EDEDEC] placeholder-[#85858B] rounded-lg pl-9 pr-3 border border-white/[0.08] focus:outline-none focus:border-white/[0.25] transition-colors duration-150"
            />
            <Search
              className="w-4 h-4 text-[#85858B] absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
            />
          </div>
        )}
      </div>

      {/* Batch Tabs */}
      {!isFiltering && totalBatches > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {batches.map((batch, idx) => (
            <button
              key={batch.label}
              type="button"
              onClick={() => setSelectedBatchIndex(idx)}
              className={`h-8 px-3 rounded-lg font-mono text-xs tabular-nums whitespace-nowrap border transition-colors duration-150 ${
                selectedBatchIndex === idx
                  ? 'bg-[#232325] text-[#EDEDEC] border-white/[0.14]'
                  : 'bg-[#19191B] text-[#A1A1A6] border-white/[0.06] hover:text-[#EDEDEC]'
              }`}
            >
              {batch.label}
            </button>
          ))}
        </div>
      )}

      {/* Episode Grid */}
      {displayEpisodes.length === 0 ? (
        <div className="p-8 text-center text-sm text-[#85858B] bg-[#19191B] rounded-xl border border-white/[0.08]">
          Episode tidak ditemukan
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {displayEpisodes.map((ep) => {
            const isWatched = watchedEpisodeIds.includes(ep.episodeId);
            return (
              <Link
                key={ep.episodeId}
                href={`/watch/${animeId}/${ep.episodeId}`}
                className={`group flex items-center justify-between h-10 px-3 rounded-lg border text-sm transition-colors duration-150 ${
                  isWatched
                    ? 'bg-[#232325] border-white/[0.12] text-[#EDEDEC]'
                    : 'bg-[#19191B] border-white/[0.08] text-[#A1A1A6] hover:bg-[#232325] hover:border-white/[0.16] hover:text-[#EDEDEC]'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <Play
                    className="w-3.5 h-3.5 shrink-0 text-[#85858B] group-hover:text-[#EDEDEC]"
                    strokeWidth={1.5}
                  />
                  <span className="truncate font-mono text-xs tabular-nums">
                    {ep.title}
                  </span>
                </div>

                {isWatched && (
                  <CheckCircle2
                    className="w-4 h-4 text-[#4CC38A] shrink-0 ml-1"
                    strokeWidth={1.5}
                  />
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
