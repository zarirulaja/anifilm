'use client';

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import VideoPlayer from '@/components/VideoPlayer';
import ServerSelector from '@/components/ServerSelector';
import { EpisodeDetail, ServerOption } from '@/lib/anime/types';
import { getWatchProgress } from '@/lib/storage/historyStorage';
import { useToast } from '@/components/ui/Toast';

export default function WatchPage({
  params,
}: {
  params: { animeId: string; episodeId: string };
}) {
  const { animeId, episodeId } = params;
  const { showToast } = useToast();

  const [episode, setEpisode] = useState<EpisodeDetail | null>(null);
  const [animePoster, setAnimePoster] = useState<string>('');
  const [animeTitle, setAnimeTitle] = useState<string>('');
  const [activeStreamUrl, setActiveStreamUrl] = useState<string>('');
  const [fallbackStreamUrl, setFallbackStreamUrl] = useState<string>('');
  const [embedBlocked, setEmbedBlocked] = useState<boolean>(false);
  const [isIframeStream, setIsIframeStream] = useState<boolean>(true);
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null);
  const [selectedQuality, setSelectedQuality] = useState<string | null>(null);
  const [initialProgress, setInitialProgress] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [streamLoading, setStreamLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (animeId) {
      fetch(`/api/anime/${animeId}`)
        .then((r) => r.json())
        .then((j) => {
          if (j.success && j.data) {
            if (j.data.poster) setAnimePoster(j.data.poster);
            if (j.data.title) setAnimeTitle(j.data.title);
          }
        })
        .catch(() => {});
    }
  }, [animeId]);

  useEffect(() => {
    async function loadEpisode() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/anime/episode/${episodeId}`);
        const json = await res.json();
        if (json.success) {
          const epData: EpisodeDetail = json.data;
          setEpisode(epData);
          setActiveStreamUrl(epData.defaultStreamingUrl);
          setFallbackStreamUrl(epData.defaultFallbackUrl || '');
          setEmbedBlocked(Boolean(epData.defaultEmbedBlocked));
          setIsIframeStream(
            epData.defaultIsIframe !== undefined
              ? epData.defaultIsIframe
              : (!epData.defaultStreamingUrl?.includes('.mp4') &&
                !epData.defaultStreamingUrl?.includes('googlevideo.com'))
          );

          const firstQuality = epData.qualities?.[0];
          const firstServer = firstQuality?.servers?.[0];
          if (firstServer?.serverId) {
            setSelectedServerId(firstServer.serverId);
            setSelectedQuality(firstQuality.quality);
          }

          const savedProg = getWatchProgress(animeId, episodeId);
          if (savedProg && savedProg.progressSeconds > 10) {
            setInitialProgress(savedProg.progressSeconds);
          }
        } else {
          setError(json.error || 'Detail episode tidak ditemukan');
        }
      } catch (err) {
        console.error('Watch page error:', err);
        setError('Gagal memuat episode');
      } finally {
        setLoading(false);
      }
    }

    if (episodeId) loadEpisode();
  }, [animeId, episodeId]);

  const handleSelectServer = async (server: ServerOption, quality: string) => {
    setSelectedServerId(server.serverId);
    setSelectedQuality(quality);
    setFallbackStreamUrl('');
    setEmbedBlocked(false);
    if (!server.serverId) return;

    if (episode && server.serverId === episode.defaultStreamingUrl) {
      setActiveStreamUrl(server.serverId);
      setFallbackStreamUrl(episode.defaultFallbackUrl || '');
      setEmbedBlocked(Boolean(episode.defaultEmbedBlocked));
      setIsIframeStream(
        episode.defaultIsIframe !== undefined
          ? episode.defaultIsIframe
          : (!server.serverId.includes('.mp4') &&
            !server.serverId.includes('googlevideo.com'))
      );
      return;
    }

    const isHttpUrl =
      server.serverId.startsWith('http://') || server.serverId.startsWith('https://');
    const endpoint = isHttpUrl
      ? `/api/anime/server/resolve?url=${encodeURIComponent(server.serverId)}`
      : `/api/anime/server/${encodeURIComponent(server.serverId)}`;

    setStreamLoading(true);
    try {
      const res = await fetch(endpoint);
      const json = await res.json();
      if (json.success && json.data?.url) {
        setActiveStreamUrl(json.data.url);
        setFallbackStreamUrl(json.data.fallbackUrl || '');
        setEmbedBlocked(Boolean(json.data.embedBlocked));
        setIsIframeStream(json.data.isIframe !== false);
      } else {
        showToast('Gagal mengambil video dari server ini, coba mirror lain', 'error');
      }
    } catch (err) {
      console.error('Server switch error:', err);
      showToast('Koneksi server bermasalah, coba mirror lain', 'error');
    } finally {
      setStreamLoading(false);
    }
  };

  const alternativeCandidate = useMemo(() => {
    if (!episode?.qualities) return null;
    const order = ['Oploverz', '720p HD', '480p SD', '360p Low Data', '1080p Full HD'];
    for (const qName of order) {
      const group = episode.qualities.find((q) => q.quality === qName);
      if (!group) continue;
      const candidate = group.servers.find(
        (srv) =>
          srv.serverId !== selectedServerId &&
          !/moedesu|ondesu|odstream|odcdn|otakustream|otakuplay|desudrive/i.test(srv.title)
      );
      if (candidate) {
        return { server: candidate, quality: group.quality };
      }
    }
    return null;
  }, [episode, selectedServerId]);

  const handleSwitchAlternativeServer = () => {
    if (!alternativeCandidate) return;
    handleSelectServer(alternativeCandidate.server, alternativeCandidate.quality);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="w-full aspect-video rounded-xl skeleton" />
        <div className="h-24 w-full rounded-xl skeleton" />
      </div>
    );
  }

  if (error || !episode) {
    return (
      <div className="p-8 rounded-2xl bg-[#19191B] border border-white/[0.1] flex flex-col items-center justify-center text-center gap-4">
        <AlertCircle className="w-8 h-8 text-[#E5484D]" strokeWidth={1.5} />
        <h2 className="text-lg font-medium text-[#EDEDEC]">
          {error || 'Episode tidak ditemukan'}
        </h2>
        <Link
          href={`/anime/${animeId}`}
          className="inline-flex items-center h-10 px-5 rounded-lg bg-[#EDEDEC] text-[#141415] font-medium text-sm"
        >
          Kembali ke detail
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="space-y-1">
          <Link
            href={`/anime/${animeId}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#A1A1A6] hover:text-[#EDEDEC] transition-colors duration-150"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Kembali ke detail</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-medium tracking-[-0.015em] text-[#EDEDEC]">
            {episode.title}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {episode.hasPrevEpisode && episode.prevEpisodeId ? (
            <Link
              href={`/watch/${animeId}/${episode.prevEpisodeId}`}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#EDEDEC] text-xs font-medium border border-white/[0.08] transition-colors duration-150"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
              <span>Episode sebelumnya</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#19191B] text-[#85858B] text-xs font-medium border border-white/[0.06] opacity-50"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
              <span>Episode sebelumnya</span>
            </button>
          )}

          {episode.hasNextEpisode && episode.nextEpisodeId ? (
            <Link
              href={`/watch/${animeId}/${episode.nextEpisodeId}`}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#EDEDEC] hover:bg-white text-[#141415] text-xs font-medium transition-colors duration-150"
            >
              <span>Episode berikutnya</span>
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#19191B] text-[#85858B] text-xs font-medium border border-white/[0.06] opacity-50"
            >
              <span>Episode berikutnya</span>
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      {/* Player */}
      <div className="relative">
        {streamLoading && (
          <div className="absolute inset-0 z-20 bg-[#0E0E10]/85 backdrop-blur-sm flex items-center justify-center rounded-xl">
            <span className="text-sm font-medium text-[#EDEDEC]">Memuat server</span>
          </div>
        )}

        <VideoPlayer
          streamUrl={activeStreamUrl}
          fallbackUrl={fallbackStreamUrl}
          embedBlocked={embedBlocked}
          onSwitchAlternativeServer={
            alternativeCandidate ? handleSwitchAlternativeServer : undefined
          }
          isIframe={isIframeStream}
          mediaType="anime"
          animeId={animeId}
          animeTitle={animeTitle || episode.title}
          poster={animePoster}
          episodeId={episodeId}
          episodeTitle={episode.title}
          initialProgress={initialProgress}
          nextEpisodeId={episode.nextEpisodeId}
        />
      </div>

      <ServerSelector
        qualities={episode.qualities}
        selectedServerId={selectedServerId}
        selectedQuality={selectedQuality}
        onSelectServer={handleSelectServer}
      />
    </div>
  );
}
