'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { History, Trash2, Play, AlertTriangle, Clock } from 'lucide-react';
import { WatchProgressItem } from '@/lib/anime/types';
import { formatDuration, formatRelativeTime } from '@/lib/utils/time';
import { useToast } from '@/components/ui/Toast';
import { useMediaMode } from '@/context/MediaModeContext';
import {
  getWatchHistory,
  removeWatchHistoryItem,
  clearWatchHistory,
} from '@/lib/storage/historyStorage';

export default function WatchHistoryPage() {
  const { mode } = useMediaMode();
  const { showToast } = useToast();
  const [historyList, setHistoryList] = useState<WatchProgressItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showClearModal, setShowClearModal] = useState(false);

  const fetchHistory = () => {
    setLoading(true);
    try {
      const filtered = getWatchHistory(mode);
      setHistoryList(filtered);
    } catch (err) {
      console.error('Fetch history error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    const handleUpdate = () => fetchHistory();
    window.addEventListener('watch-history-updated', handleUpdate);
    return () => window.removeEventListener('watch-history-updated', handleUpdate);
  }, [mode]);

  const removeHistoryItem = (id: string) => {
    try {
      removeWatchHistoryItem(id);
      setHistoryList((prev) => prev.filter((item) => item.id !== id));
      showToast('Item riwayat dihapus dari perangkat ini', 'info');
    } catch (err) {
      console.error('Remove history error:', err);
      showToast('Gagal menghapus item riwayat', 'error');
    }
  };

  const clearAllHistory = () => {
    try {
      clearWatchHistory(mode);
      setHistoryList([]);
      setShowClearModal(false);
      showToast('Seluruh riwayat tontonan telah dibersihkan', 'info');
    } catch (err) {
      console.error('Clear history error:', err);
      showToast('Gagal membersihkan riwayat', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#EDEDEC]">
            Riwayat tontonan
          </h1>
          <p className="text-sm text-[#A1A1A6]">
            Daftar tayangan {mode === 'anime' ? 'anime' : 'film dan series'} yang pernah diputar di perangkat ini
          </p>
        </div>

        {historyList.length > 0 && (
          <button
            type="button"
            onClick={() => setShowClearModal(true)}
            className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#A1A1A6] hover:text-[#EDEDEC] text-xs font-medium border border-white/[0.08] transition-colors duration-150 self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            <span>Bersihkan riwayat</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 w-full rounded-xl skeleton" />
          ))}
        </div>
      ) : historyList.length === 0 ? (
        <div className="py-16 px-6 rounded-xl bg-[#19191B] border border-white/[0.08] text-center space-y-3">
          <History className="w-6 h-6 text-[#85858B] mx-auto" strokeWidth={1.5} />
          <h2 className="text-base font-medium text-[#EDEDEC]">
            Belum ada riwayat tontonan {mode === 'anime' ? 'anime' : 'film'}
          </h2>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center h-10 px-5 rounded-lg bg-[#EDEDEC] hover:bg-white text-[#141415] font-medium text-sm transition-colors duration-150"
            >
              Mulai menonton
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {historyList.map((item) => {
            const percentage =
              item.durationSeconds > 0
                ? Math.min(100, Math.round((item.progressSeconds / item.durationSeconds) * 100))
                : 0;

            let itemHref = `/watch/${item.animeId}/${item.episodeId}`;
            let detailHref = `/anime/${item.animeId}`;
            if (mode === 'movie') {
              const seasonEpMatch = /^s(\d+)e(\d+)$/i.exec(item.episodeId || '');
              itemHref = seasonEpMatch
                ? `/movie/${item.animeId}?type=series&s=${seasonEpMatch[1]}&e=${seasonEpMatch[2]}`
                : `/movie/${item.animeId}`;
              detailHref = seasonEpMatch
                ? `/movie/${item.animeId}?type=series`
                : `/movie/${item.animeId}`;
            }

            return (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl bg-[#19191B] border border-white/[0.08] hover:border-white/[0.16] gap-4 transition-colors duration-150"
              >
                <div className="flex items-center gap-4 min-w-0 w-full sm:w-auto">
                  <div className="relative aspect-video w-28 sm:w-36 rounded-lg overflow-hidden bg-[#0E0E10] shrink-0">
                    <img
                      src={item.poster}
                      alt={item.animeTitle}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&q=80';
                      }}
                    />
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/[0.12]">
                      <div
                        className={`h-full ${mode === 'anime' ? 'bg-[#E5484D]' : 'bg-[#5B8DEF]'}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <Link
                      href={detailHref}
                      className="text-base font-medium text-[#EDEDEC] hover:text-white line-clamp-1"
                    >
                      {item.animeTitle}
                    </Link>
                    <p className="text-xs text-[#A1A1A6]">{item.episodeTitle}</p>
                    <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-[#85858B] pt-1">
                      <Clock className="w-3.5 h-3.5 text-[#85858B] shrink-0" strokeWidth={1.5} />
                      <span>
                        {formatDuration(item.progressSeconds)} / {formatDuration(item.durationSeconds)} ({percentage}%)
                      </span>
                      <span>·</span>
                      <span className="font-sans">{formatRelativeTime(item.updatedAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <Link
                    href={itemHref}
                    className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#EDEDEC] hover:bg-white text-[#141415] font-medium text-xs transition-colors duration-150"
                  >
                    <Play className="w-3.5 h-3.5 fill-[#141415]" strokeWidth={1.5} />
                    <span>Lanjutkan</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => removeHistoryItem(item.id)}
                    className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#85858B] hover:text-[#EDEDEC] border border-white/[0.08] transition-colors duration-150"
                    title="Hapus item ini"
                    aria-label={`Hapus ${item.animeTitle}`}
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showClearModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setShowClearModal(false)}
        >
          <div
            className="bg-[#141415] border border-white/[0.12] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-[0_16px_48px_rgba(0,0,0,0.6)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-[#EDEDEC]">
              <AlertTriangle className="w-5 h-5 text-[#E5484D] shrink-0" strokeWidth={1.5} />
              <h3 className="text-lg font-medium">Konfirmasi hapus riwayat</h3>
            </div>
            <p className="text-sm text-[#A1A1A6]">
              Seluruh riwayat tontonan pada perangkat ini akan dihapus dan tidak dapat dikembalikan.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="h-9 px-4 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#EDEDEC] text-xs font-medium border border-white/[0.08] transition-colors duration-150"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={clearAllHistory}
                className="h-9 px-4 rounded-lg bg-[#E5484D] hover:bg-[#E5484D]/90 text-white text-xs font-medium transition-colors duration-150"
              >
                Hapus semua
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
