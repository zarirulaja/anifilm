'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Trash2, Play } from 'lucide-react';
import { FavoriteItem } from '@/lib/anime/types';
import { useToast } from '@/components/ui/Toast';
import { useMediaMode } from '@/context/MediaModeContext';

export default function FavoritesPage() {
  const { mode } = useMediaMode();
  const { showToast } = useToast();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/favorites');
      const json = await res.json();
      if (json.success) {
        const allFavs: FavoriteItem[] = json.data || [];
        const filtered = allFavs.filter((item: any) => (item.mediaType || 'anime') === mode);
        setFavorites(filtered);
      }
    } catch (err) {
      console.error('Fetch favorites error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, [mode]);

  const removeFavorite = async (animeId: string, title: string) => {
    try {
      const res = await fetch(`/api/favorites?animeId=${animeId}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        setFavorites((prev) => prev.filter((item) => item.animeId !== animeId));
        showToast(`Dihapus dari favorit: ${title}`, 'info');
      }
    } catch (err) {
      console.error('Remove favorite error:', err);
      showToast('Gagal menghapus favorit', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6 space-y-1">
        <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#EDEDEC]">
          Favorit
        </h1>
        <p className="text-sm text-[#A1A1A6]">
          Daftar koleksi {mode === 'anime' ? 'anime' : 'film dan series'} pilihan yang tersimpan
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] w-full rounded-xl skeleton" />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="py-16 px-6 rounded-xl bg-[#19191B] border border-white/[0.08] text-center space-y-3">
          <Heart className="w-6 h-6 text-[#85858B] mx-auto" strokeWidth={1.5} />
          <h2 className="text-base font-medium text-[#EDEDEC]">
            Belum ada {mode === 'anime' ? 'anime' : 'film'} favorit
          </h2>
          <p className="text-sm text-[#A1A1A6] max-w-sm mx-auto">
            Buka halaman detail tayangan dan klik Tambah favorit untuk menyimpannya di sini
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center h-10 px-5 rounded-lg bg-[#EDEDEC] hover:bg-white text-[#141415] font-medium text-sm transition-colors duration-150"
            >
              Jelajahi konten
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {favorites.map((item) => {
            const isSeries =
              mode === 'movie' && item.status?.toLowerCase().includes('series');
            const detailHref =
              mode === 'anime'
                ? `/anime/${item.animeId}`
                : `/movie/${item.animeId}${isSeries ? '?type=series' : ''}`;

            return (
              <div
                key={item.id}
                className="group relative flex flex-col bg-[#19191B] rounded-xl overflow-hidden border border-white/[0.08] hover:border-white/[0.18] transition-colors duration-150"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0E0E10]">
                  <img
                    src={item.poster}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&q=80';
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => removeFavorite(item.animeId, item.title)}
                    className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-lg bg-[#141415]/90 text-[#A1A1A6] hover:text-[#E5484D] border border-white/[0.1] transition-colors duration-150 z-10"
                    title="Hapus dari favorit"
                    aria-label={`Hapus ${item.title} dari favorit`}
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>

                  <Link
                    href={detailHref}
                    className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#141415]/90 border border-white/[0.16] text-[#EDEDEC] flex items-center justify-center">
                      <Play className="w-4 h-4 fill-[#EDEDEC] ml-0.5" strokeWidth={1.5} />
                    </div>
                  </Link>
                </div>

                <div className="p-3 space-y-1">
                  <Link
                    href={detailHref}
                    className="text-sm font-medium text-[#EDEDEC] hover:text-white line-clamp-2 leading-snug block"
                  >
                    {item.title}
                  </Link>
                  {item.rating && (
                    <p className="font-mono text-xs tabular-nums text-[#85858B]">
                      Skor {item.rating}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
