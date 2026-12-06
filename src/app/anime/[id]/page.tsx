'use client';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Play, Heart, AlertCircle } from 'lucide-react';
import EpisodeList from '@/components/EpisodeList';
import { AnimeDetail } from '@/lib/anime/types';
import { useToast } from '@/components/ui/Toast';
import { getWatchHistory } from '@/lib/storage/historyStorage';

export default function AnimeDetailPage({ params }: { params: { id: string } }) {
  const animeId = params.id;
  const { showToast } = useToast();

  const [anime, setAnime] = useState<AnimeDetail | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [watchedEpisodeIds, setWatchedEpisodeIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/anime/${animeId}`);
        const json = await res.json();
        if (json.success) {
          setAnime(json.data);
        } else {
          setError(json.error || 'Detail anime tidak ditemukan');
        }

        const favRes = await fetch('/api/favorites');
        const favJson = await favRes.json();
        if (favJson.success && Array.isArray(favJson.data)) {
          const exists = favJson.data.some((f: any) => f.animeId === animeId);
          setIsFavorite(exists);
        }

        const userHistory = getWatchHistory('anime');
        const watchedIds = userHistory
          .filter((item) => item.animeId === animeId)
          .map((item) => item.episodeId);
        setWatchedEpisodeIds(watchedIds);
      } catch (err) {
        console.error('Anime detail load error:', err);
        setError('Gagal memuat detail anime');
      } finally {
        setLoading(false);
      }
    }

    if (animeId) loadData();
  }, [animeId]);

  const toggleFavorite = async () => {
    if (!anime) return;
    try {
      if (isFavorite) {
        await fetch(`/api/favorites?animeId=${animeId}`, { method: 'DELETE' });
        setIsFavorite(false);
        showToast(`Dihapus dari favorit: ${anime.title}`, 'info');
      } else {
        await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            animeId: anime.id,
            title: anime.title,
            poster: anime.poster,
            status: anime.status,
            rating: anime.score,
          }),
        });
        setIsFavorite(true);
        showToast(`Ditambahkan ke favorit: ${anime.title}`, 'success');
      }
    } catch (err) {
      console.error('Toggle favorite error:', err);
      showToast('Gagal mengubah status favorit', 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="w-full h-80 rounded-2xl skeleton" />
        <div className="h-10 w-1/3 skeleton rounded-xl" />
        <div className="h-40 w-full skeleton rounded-xl" />
      </div>
    );
  }

  if (error || !anime) {
    return (
      <div className="p-8 rounded-2xl bg-[#19191B] border border-white/[0.1] flex flex-col items-center justify-center text-center gap-4">
        <AlertCircle className="w-8 h-8 text-[#E5484D]" strokeWidth={1.5} />
        <h2 className="text-lg font-medium text-[#EDEDEC]">
          {error || 'Anime tidak ditemukan'}
        </h2>
        <Link
          href="/"
          className="inline-flex items-center h-10 px-5 rounded-lg bg-[#EDEDEC] text-[#141415] font-medium text-sm"
        >
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  const firstEpisodeId = anime.episodeList?.[0]?.episodeId;
  const metaParts: string[] = [];
  if (anime.score) metaParts.push(`Skor ${anime.score}`);
  if (anime.status) metaParts.push(anime.status);
  if (anime.type) metaParts.push(anime.type);

  return (
    <div className="space-y-8">
      {/* Header Panel */}
      <div className="relative w-full rounded-2xl overflow-hidden bg-[#19191B] border border-white/[0.08] p-6 sm:p-8">
        {anime.banner && (
          <div className="absolute inset-0 z-0">
            <img
              src={anime.banner}
              alt={anime.title}
              className="w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#19191B] via-[#19191B]/90 to-[#19191B]/60" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#19191B] via-transparent to-transparent" />
          </div>
        )}

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4 lg:col-span-3">
            <div className="relative aspect-[3/4] w-48 sm:w-full mx-auto rounded-xl overflow-hidden border border-white/[0.1] bg-[#0E0E10]">
              <img
                src={anime.poster}
                alt={anime.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-8 lg:col-span-9 space-y-5">
            <div className="space-y-2">
              {metaParts.length > 0 && (
                <p className="font-mono text-xs tabular-nums text-[#A1A1A6]">
                  {metaParts.join(' · ')}
                </p>
              )}

              <h1 className="text-2xl sm:text-4xl font-medium tracking-[-0.02em] leading-[1.12] text-[#EDEDEC]">
                {anime.title}
              </h1>

              {anime.japanese && (
                <p className="text-xs text-[#85858B] font-mono">{anime.japanese}</p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#141415] p-4 rounded-xl border border-white/[0.06] text-xs">
              <div>
                <span className="text-[#85858B] block mb-1">Studio</span>
                <span className="font-medium text-[#EDEDEC]">{anime.studios || '-'}</span>
              </div>
              <div>
                <span className="text-[#85858B] block mb-1">Durasi</span>
                <span className="font-medium text-[#EDEDEC] font-mono tabular-nums">
                  {anime.duration || '-'}
                </span>
              </div>
              <div>
                <span className="text-[#85858B] block mb-1">Rilis</span>
                <span className="font-medium text-[#EDEDEC]">{anime.aired || '-'}</span>
              </div>
              <div>
                <span className="text-[#85858B] block mb-1">Produser</span>
                <span className="font-medium text-[#EDEDEC] truncate block">
                  {anime.producers || '-'}
                </span>
              </div>
            </div>

            {anime.genres.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                {anime.genres.map((g) => (
                  <span
                    key={g.genreId}
                    className="px-3 py-1 rounded-md bg-[#232325] text-xs text-[#A1A1A6] border border-white/[0.06]"
                  >
                    {g.title}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3 pt-1 flex-wrap">
              {firstEpisodeId ? (
                <Link
                  href={`/watch/${anime.id}/${firstEpisodeId}`}
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#EDEDEC] hover:bg-white text-[#141415] font-medium text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-colors duration-150"
                >
                  <Play className="w-4 h-4 fill-[#141415]" strokeWidth={1.5} />
                  <span>Tonton sekarang</span>
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="h-11 px-5 rounded-lg bg-[#232325] text-[#85858B] font-medium text-sm border border-white/[0.06]"
                >
                  Episode belum tersedia
                </button>
              )}

              <button
                type="button"
                onClick={toggleFavorite}
                className={`inline-flex items-center gap-2 h-11 px-5 rounded-lg text-sm font-medium border transition-colors duration-150 ${
                  isFavorite
                    ? 'bg-[#232325] border-white/[0.18] text-[#EDEDEC]'
                    : 'bg-[#232325] border-white/[0.08] text-[#A1A1A6] hover:text-[#EDEDEC] hover:bg-[#2B2B2F]'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${
                    isFavorite ? 'fill-[#E5484D] text-[#E5484D]' : 'text-[#85858B]'
                  }`}
                  strokeWidth={1.5}
                />
                <span>{isFavorite ? 'Dalam favorit' : 'Tambah favorit'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Synopsis */}
      {anime.synopsis.length > 0 && (
        <section className="bg-[#19191B] p-6 rounded-xl border border-white/[0.08] space-y-3">
          <h2 className="text-lg font-medium text-[#EDEDEC]">Sinopsis</h2>
          <div className="text-sm text-[#A1A1A6] leading-relaxed space-y-3">
            {anime.synopsis.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </section>
      )}

      {/* Official Trailer */}
      {anime.trailerUrl && (
        <section className="bg-[#19191B] p-6 rounded-xl border border-white/[0.08] space-y-4">
          <h2 className="text-lg font-medium text-[#EDEDEC]">Trailer resmi</h2>
          <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black border border-white/[0.08]">
            <iframe
              src={anime.trailerUrl}
              title={`${anime.title} Trailer`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      )}

      <EpisodeList
        animeId={anime.id}
        episodes={anime.episodeList}
        watchedEpisodeIds={watchedEpisodeIds}
      />
    </div>
  );
}
