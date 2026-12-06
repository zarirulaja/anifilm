'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Captions,
  ExternalLink,
  Heart,
  Play,
  Server,
  User,
  Youtube,
} from 'lucide-react';
import VideoPlayer from '@/components/VideoPlayer';
import MovieCard from '@/components/MovieCard';
import TrailerModal from '@/components/TrailerModal';
import { buildMovieStreamUrls } from '@/lib/movie/adapter';
import {
  MovieDetail,
  SeriesEpisodeDetail,
  StreamSourceItem,
} from '@/lib/movie/types';
import { useToast } from '@/components/ui/Toast';

function MovieDetailContent({ movieId }: { movieId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const playerSectionRef = useRef<HTMLDivElement>(null);

  const typeParam = searchParams.get('type');
  const sParam = Math.max(1, Number(searchParams.get('s') || '1') || 1);
  const eParam = Math.max(1, Number(searchParams.get('e') || '1') || 1);

  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [streamUrls, setStreamUrls] = useState<StreamSourceItem[]>([]);
  const [selectedServerIdx, setSelectedServerIdx] = useState(0);
  const [activeSeason, setActiveSeason] = useState<number>(sParam);
  const [activeEpisode, setActiveEpisode] = useState<number>(eParam);
  const [seasonEpisodes, setSeasonEpisodes] = useState<SeriesEpisodeDetail[]>([]);
  const [episodesLoading, setEpisodesLoading] = useState(false);

  const [isFavorite, setIsFavorite] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMovieData() {
      setLoading(true);
      setError(null);
      try {
        const qs = typeParam ? `?type=${encodeURIComponent(typeParam)}` : '';
        const res = await fetch(`/api/movie/${movieId}${qs}`);
        const json = await res.json();
        if (json.success && json.data) {
          const mData: MovieDetail = json.data;
          setMovie(mData);

          let initialSeason = sParam;
          if (mData.type === 'series' && mData.seasons && mData.seasons.length > 0) {
            const hasRequested = mData.seasons.some((s) => s.seasonNumber === sParam);
            if (!hasRequested) {
              initialSeason = mData.seasons[0].seasonNumber;
            }
          }
          const initialEp = mData.type === 'series' ? eParam : 1;

          setActiveSeason(initialSeason);
          setActiveEpisode(initialEp);

          if (mData.type === 'series') {
            const dynamicStreams = buildMovieStreamUrls(
              mData.id,
              true,
              initialSeason,
              initialEp
            );
            setStreamUrls(dynamicStreams);
          } else {
            setStreamUrls(mData.streamUrls || []);
          }
          setSelectedServerIdx(0);
        } else {
          setError(json.error || 'Detail film tidak ditemukan');
        }

        const favRes = await fetch('/api/favorites');
        const favJson = await favRes.json();
        if (favJson.success && Array.isArray(favJson.data)) {
          const exists = favJson.data.some((f: any) => f.animeId === movieId);
          setIsFavorite(exists);
        }
      } catch (err) {
        console.error('Movie detail error:', err);
        setError('Gagal memuat detail film');
      } finally {
        setLoading(false);
      }
    }

    if (movieId) loadMovieData();
  }, [movieId, typeParam]);

  useEffect(() => {
    if (!movie || movie.type !== 'series') return;

    let cancelled = false;
    async function loadSeason() {
      setEpisodesLoading(true);
      try {
        const res = await fetch(`/api/movie/${movie!.id}/season/${activeSeason}`);
        const json = await res.json();
        if (!cancelled && json.success && json.data) {
          setSeasonEpisodes(json.data.episodes || []);
        }
      } catch (err) {
        console.error('Season fetch error:', err);
      } finally {
        if (!cancelled) setEpisodesLoading(false);
      }
    }

    loadSeason();
    return () => {
      cancelled = true;
    };
  }, [movie, activeSeason]);

  const activeStream = streamUrls[selectedServerIdx] || streamUrls[0];
  const activeStreamUrl = activeStream?.url || '';
  const selectedProvider = activeStream?.provider || '';

  const currentEpisodeObj = useMemo(
    () => seasonEpisodes.find((ep) => ep.episodeNumber === activeEpisode),
    [seasonEpisodes, activeEpisode]
  );

  const handleSelectSeason = (seasonNum: number) => {
    if (!movie || seasonNum === activeSeason) return;
    setActiveSeason(seasonNum);
    setActiveEpisode(1);
    const nextStreams = buildMovieStreamUrls(movie.id, true, seasonNum, 1);
    setStreamUrls(nextStreams);
    router.replace(`/movie/${movie.id}?type=series&s=${seasonNum}&e=1`, {
      scroll: false,
    });
  };

  const handleSelectEpisode = (epNum: number) => {
    if (!movie) return;
    setActiveEpisode(epNum);
    const nextStreams = buildMovieStreamUrls(movie.id, true, activeSeason, epNum);
    setStreamUrls(nextStreams);
    router.replace(`/movie/${movie.id}?type=series&s=${activeSeason}&e=${epNum}`, {
      scroll: false,
    });
    playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast(`Memutar Season ${activeSeason} Episode ${epNum}`, 'info');
  };

  const toggleFavorite = async () => {
    if (!movie) return;
    try {
      if (isFavorite) {
        await fetch(`/api/favorites?animeId=${movieId}`, { method: 'DELETE' });
        setIsFavorite(false);
        showToast(`Dihapus dari favorit: ${movie.title}`, 'info');
      } else {
        await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mediaType: 'movie',
            animeId: movie.id,
            title: movie.title,
            poster: movie.poster,
            status: movie.type === 'series' ? 'Series' : 'Film',
            rating: movie.rating,
          }),
        });
        setIsFavorite(true);
        showToast(`Ditambahkan ke favorit: ${movie.title}`, 'success');
      }
    } catch (err) {
      console.error('Toggle favorite error:', err);
      showToast('Gagal mengubah status favorit', 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="w-full h-96 rounded-2xl skeleton" />
        <div className="w-full aspect-video rounded-xl skeleton" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="p-8 rounded-2xl bg-[#19191B] border border-white/[0.1] flex flex-col items-center justify-center text-center gap-4">
        <AlertCircle className="w-8 h-8 text-[#E5484D]" strokeWidth={1.5} />
        <h2 className="text-lg font-medium text-[#EDEDEC]">
          {error || 'Film tidak ditemukan'}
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

  const releaseYear = movie.releaseDate ? String(movie.releaseDate).slice(0, 4) : '-';
  const headerMeta: string[] = [movie.type === 'series' ? 'Series' : 'Film'];
  if (releaseYear !== '-') headerMeta.push(releaseYear);
  if (movie.rating) headerMeta.push(`Skor ${movie.rating}`);

  return (
    <div className="space-y-10">
      {/* Backdrop Header */}
      <div className="relative w-full rounded-2xl overflow-hidden bg-[#19191B] border border-white/[0.08] p-6 sm:p-8">
        {movie.backdrop && (
          <div className="absolute inset-0 z-0">
            <img
              src={movie.backdrop}
              alt={movie.title}
              className="w-full h-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#19191B] via-[#19191B]/90 to-[#19191B]/55" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#19191B] via-transparent to-transparent" />
          </div>
        )}

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4 lg:col-span-3">
            <div className="relative aspect-[3/4] w-48 sm:w-full mx-auto rounded-xl overflow-hidden border border-white/[0.1] bg-[#0E0E10]">
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-8 lg:col-span-9 space-y-5">
            <div className="space-y-2">
              <p className="font-mono text-xs tabular-nums text-[#A1A1A6]">
                {headerMeta.join(' · ')}
              </p>

              <h1 className="text-2xl sm:text-4xl font-medium tracking-[-0.02em] leading-[1.12] text-[#EDEDEC]">
                {movie.title}
              </h1>

              {movie.tagline && (
                <p className="text-sm text-[#A1A1A6]">{movie.tagline}</p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#141415] p-4 rounded-xl border border-white/[0.06] text-xs">
              <div>
                <span className="text-[#85858B] block mb-1">Durasi</span>
                <span className="font-medium text-[#EDEDEC] font-mono tabular-nums">
                  {movie.duration || '-'}
                </span>
              </div>
              <div>
                <span className="text-[#85858B] block mb-1">Tahun rilis</span>
                <span className="font-medium text-[#EDEDEC] font-mono tabular-nums">
                  {releaseYear}
                </span>
              </div>
              <div>
                <span className="text-[#85858B] block mb-1">
                  {movie.type === 'series' ? 'Kreator' : 'Sutradara'}
                </span>
                <span className="font-medium text-[#EDEDEC] truncate block">
                  {movie.directors?.join(', ') || '-'}
                </span>
              </div>
              <div>
                <span className="text-[#85858B] block mb-1">Negara</span>
                <span className="font-medium text-[#EDEDEC] truncate block">
                  {movie.countries?.join(', ') || '-'}
                </span>
              </div>
            </div>

            {movie.genres.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                {movie.genres.map((g, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-md bg-[#232325] text-xs text-[#A1A1A6] border border-white/[0.06]"
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3 pt-1 flex-wrap">
              <button
                type="button"
                onClick={() =>
                  playerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#EDEDEC] hover:bg-white text-[#141415] text-sm font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-colors duration-150"
              >
                <Play className="w-4 h-4 fill-[#141415]" strokeWidth={1.5} />
                <span>
                  {movie.type === 'series'
                    ? `Tonton S${activeSeason} E${activeEpisode}`
                    : 'Tonton sekarang'}
                </span>
              </button>

              {movie.trailerKey && (
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#EDEDEC] text-sm font-medium border border-white/[0.08] transition-colors duration-150"
                >
                  <Youtube className="w-4 h-4 text-[#85858B]" strokeWidth={1.5} />
                  <span>Tonton trailer</span>
                </button>
              )}

              <button
                type="button"
                onClick={toggleFavorite}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#EDEDEC] text-sm font-medium border border-white/[0.08] transition-colors duration-150"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isFavorite ? 'fill-[#5B8DEF] text-[#5B8DEF]' : 'text-[#85858B]'
                  }`}
                  strokeWidth={1.5}
                />
                <span>{isFavorite ? 'Dalam favorit' : 'Tambah favorit'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Video Player Section */}
      <div ref={playerSectionRef} className="space-y-4 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-medium text-[#EDEDEC]">
            {movie.type === 'series'
              ? `Season ${activeSeason} · Episode ${activeEpisode}${
                  currentEpisodeObj?.name ? ` — ${currentEpisodeObj.name}` : ''
                }`
              : 'Pemutar film'}
          </h2>

          {activeStreamUrl && (
            <a
              href={activeStreamUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#EDEDEC] font-medium text-xs border border-white/[0.08] transition-colors duration-150"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#85858B]" strokeWidth={1.5} />
              <span>Buka di tab baru</span>
            </a>
          )}
        </div>

        <VideoPlayer
          streamUrl={activeStreamUrl}
          isIframe={true}
          mediaType="movie"
          animeId={movie.id}
          animeTitle={movie.title}
          poster={movie.poster}
          episodeId={movie.type === 'series' ? `s${activeSeason}e${activeEpisode}` : 'full-movie'}
          episodeTitle={
            movie.type === 'series'
              ? `Season ${activeSeason} Episode ${activeEpisode}`
              : 'Full Movie'
          }
        />

        {streamUrls.length > 0 && (
          <div className="space-y-3 bg-[#19191B] p-4 sm:p-5 rounded-xl border border-white/[0.08]">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-2 text-xs font-medium text-[#A1A1A6] mr-1">
                <Server className="w-4 h-4 text-[#85858B]" strokeWidth={1.5} />
                <span>Server:</span>
              </span>

              {streamUrls.map((s, idx) => (
                <button
                  key={`${idx}-${s.provider}`}
                  type="button"
                  onClick={() => {
                    setSelectedServerIdx(idx);
                    showToast(`Mengalihkan ke ${s.provider}`, 'info');
                  }}
                  className={`h-9 px-3 rounded-lg text-xs font-medium border transition-colors duration-150 ${
                    selectedProvider === s.provider
                      ? 'bg-[#EDEDEC] text-[#141415] border-[#EDEDEC]'
                      : 'bg-[#232325] text-[#A1A1A6] border-white/[0.08] hover:text-[#EDEDEC] hover:bg-[#2B2B2F]'
                  }`}
                >
                  {s.provider}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-[#85858B] pt-2 border-t border-white/[0.06]">
              <Captions className="w-4 h-4 text-[#85858B] shrink-0" strokeWidth={1.5} />
              <span>
                Jika subtitle Indonesia belum aktif otomatis, pilih ikon CC lalu Indonesian di dalam pemutar, atau gunakan Server 3 VidSrc XYZ
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Season & Episode Selector */}
      {movie.type === 'series' && movie.seasons && movie.seasons.length > 0 && (
        <section className="space-y-5 bg-[#19191B] p-5 sm:p-6 rounded-xl border border-white/[0.08]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <h2 className="text-lg font-medium text-[#EDEDEC]">
              Season dan episode
            </h2>

            <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap">
              {movie.seasons.map((s) => (
                <button
                  key={s.seasonNumber}
                  type="button"
                  onClick={() => handleSelectSeason(s.seasonNumber)}
                  className={`shrink-0 h-9 px-3 rounded-lg text-xs font-medium border transition-colors duration-150 ${
                    activeSeason === s.seasonNumber
                      ? 'bg-[#EDEDEC] text-[#141415] border-[#EDEDEC]'
                      : 'bg-[#232325] text-[#A1A1A6] border-white/[0.08] hover:text-[#EDEDEC]'
                  }`}
                >
                  {s.name} ·{' '}
                  <span className="font-mono tabular-nums">{s.episodeCount}</span>
                </button>
              ))}
            </div>
          </div>

          {episodesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-24 rounded-lg skeleton" />
              ))}
            </div>
          ) : seasonEpisodes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[520px] overflow-y-auto pr-1">
              {seasonEpisodes.map((ep) => {
                const isSelected = ep.episodeNumber === activeEpisode;
                return (
                  <button
                    key={ep.episodeNumber}
                    type="button"
                    onClick={() => handleSelectEpisode(ep.episodeNumber)}
                    className={`flex gap-3 p-3 rounded-lg border text-left transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#232325] border-[#5B8DEF]/70'
                        : 'bg-[#141415] border-white/[0.06] hover:border-white/[0.16] hover:bg-[#19191B]'
                    }`}
                  >
                    <div className="relative w-28 aspect-video rounded-md overflow-hidden bg-[#0E0E10] shrink-0">
                      {ep.stillUrl ? (
                        <img
                          src={ep.stillUrl}
                          alt={ep.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#85858B]">
                          <Play className="w-4 h-4" strokeWidth={1.5} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs tabular-nums text-[#85858B]">
                          EP {String(ep.episodeNumber).padStart(2, '0')}
                        </span>
                        {ep.runtime && (
                          <span className="font-mono text-xs tabular-nums text-[#85858B]">
                            {ep.runtime}m
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[#EDEDEC] line-clamp-1">
                        {ep.name}
                      </p>
                      {ep.overview && (
                        <p className="text-xs text-[#85858B] line-clamp-2 leading-snug">
                          {ep.overview}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[#85858B]">
              Daftar episode untuk season ini belum tersedia
            </p>
          )}
        </section>
      )}

      {/* Synopsis */}
      {movie.synopsis && (
        <section className="bg-[#19191B] p-6 rounded-xl border border-white/[0.08] space-y-3">
          <h2 className="text-lg font-medium text-[#EDEDEC]">Sinopsis</h2>
          <p className="text-sm text-[#A1A1A6] leading-relaxed">{movie.synopsis}</p>
        </section>
      )}

      {/* Cast Strip */}
      {movie.castMembers && movie.castMembers.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-medium text-[#EDEDEC]">Pemeran utama</h2>

          <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
            {movie.castMembers.map((actor, idx) => (
              <div
                key={`${actor.id}-${idx}`}
                className="w-32 shrink-0 snap-start rounded-xl bg-[#19191B] border border-white/[0.08] overflow-hidden"
              >
                <div className="aspect-[3/4] w-full bg-[#0E0E10] flex items-center justify-center overflow-hidden">
                  {actor.profileUrl ? (
                    <img
                      src={actor.profileUrl}
                      alt={actor.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-8 h-8 text-[#85858B]" strokeWidth={1.5} />
                  )}
                </div>
                <div className="p-3 space-y-0.5">
                  <p className="text-xs font-medium text-[#EDEDEC] line-clamp-1">
                    {actor.name}
                  </p>
                  {actor.character && (
                    <p className="text-xs text-[#85858B] line-clamp-1">
                      {actor.character}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Similar Recommendations */}
      {movie.similar && movie.similar.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-medium text-[#EDEDEC]">
            {movie.type === 'series' ? 'Series serupa' : 'Film serupa'}
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {movie.similar.map((item) => (
              <MovieCard key={`${item.type}-${item.id}`} movie={item} />
            ))}
          </div>
        </section>
      )}

      <TrailerModal
        trailerKey={trailerOpen ? movie.trailerKey || null : null}
        title={movie.title}
        onClose={() => setTrailerOpen(false)}
      />
    </div>
  );
}

export default function MovieDetailPage({ params }: { params: { id: string } }) {
  return (
    <Suspense
      fallback={
        <div className="space-y-8">
          <div className="w-full h-96 rounded-2xl skeleton" />
          <div className="w-full aspect-video rounded-xl skeleton" />
        </div>
      }
    >
      <MovieDetailContent movieId={params.id} />
    </Suspense>
  );
}
