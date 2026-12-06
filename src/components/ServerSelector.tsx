'use client';

import React from 'react';
import { Server } from 'lucide-react';
import { QualityGroup, ServerOption } from '@/lib/anime/types';

interface ServerSelectorProps {
  qualities: QualityGroup[];
  selectedServerId: string | null;
  selectedQuality?: string | null;
  onSelectServer: (server: ServerOption, quality: string) => void;
}

function formatQualityShort(label: string): string {
  return (label || 'Standard')
    .replace(/\s+(Full HD|HD|SD|Low Data)$/i, '')
    .trim();
}

export default function ServerSelector({
  qualities,
  selectedServerId,
  selectedQuality,
  onSelectServer,
}: ServerSelectorProps) {
  if (!qualities || qualities.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-[#19191B] border border-white/[0.08] text-xs text-[#85858B] text-center">
        Pilihan server tambahan tidak tersedia
      </div>
    );
  }

  return (
    <div className="space-y-4 bg-[#19191B] p-5 rounded-xl border border-white/[0.08]">
      <div className="flex items-center gap-2 text-sm font-medium text-[#EDEDEC] border-b border-white/[0.08] pb-3">
        <Server className="w-4 h-4 text-[#85858B]" strokeWidth={1.5} />
        <span>Pilihan server dan kualitas</span>
      </div>

      <div className="space-y-3">
        {qualities.map((group) => (
          <div
            key={group.quality}
            className="flex flex-col sm:flex-row sm:items-center gap-2"
          >
            <span className="font-mono text-xs tabular-nums text-[#A1A1A6] sm:w-24 shrink-0">
              {formatQualityShort(group.quality)}
            </span>

            <div className="flex items-center gap-2 flex-wrap">
              {group.servers.map((srv, idx) => {
                const isSelected =
                  selectedServerId === srv.serverId &&
                  (!selectedQuality || selectedQuality === group.quality);
                return (
                  <button
                    key={`${group.quality}-${srv.serverId}-${idx}`}
                    type="button"
                    onClick={() => onSelectServer(srv, group.quality)}
                    className={`h-9 px-3 rounded-lg text-xs font-medium border transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#EDEDEC] text-[#141415] border-[#EDEDEC]'
                        : 'bg-[#232325] text-[#A1A1A6] border-white/[0.08] hover:text-[#EDEDEC] hover:bg-[#2B2B2F]'
                    }`}
                  >
                    {srv.title}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
