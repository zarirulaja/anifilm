'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, ChevronRight, Clock } from 'lucide-react';
import { formatDuration } from '@/lib/utils/time';
import { useToast } from '@/components/ui/Toast';
import { saveWatchProgress } from '@/lib/storage/historyStorage';

interface VideoPlayerProps {
  streamUrl: string;
  fallbackUrl?: string;
  isIframe?: boolean;
  mediaType?: 'anime' | 'movie';
  animeId: string;
  animeTitle: string;
  poster: string;
  episodeId: string;
  episodeTitle: string;
  initialProgress?: number;
  nextEpisodeId?: string | null;
  onEpisodeCompleted?: () => void;
}

export default function VideoPlayer({
  streamUrl,
  fallbackUrl,
  isIframe = true,
  mediaType,
  animeId,
  animeTitle,
  poster,
  episodeId,
  episodeTitle,
  initialProgress = 0,
  nextEpisodeId,
  onEpisodeCompleted,
}: VideoPlayerProps) {
  const { showToast } = useToast();
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showResumePrompt, setShowResumePrompt] = useState(initialProgress > 10);
  const [isEnded, setIsEnded] = useState(false);
  const [useFallbackIframe, setUseFallbackIframe] = useState(false);

  const activeIsIframe = isIframe || useFallbackIframe;
  const effectiveUrl = useFallbackIframe && fallbackUrl ? fallbackUrl : streamUrl;

  const resolvedMediaType: 'anime' | 'movie' =
    mediaType ||
    (episodeId === 'full-movie' || episodeTitle.toLowerCase().includes('movie')
      ? 'movie'
      : 'anime');

  useEffect(() => {
    setUseFallbackIframe(false);
    setIsEnded(false);
  }, [streamUrl]);

  const saveProgress = (current: number, dur: number, completed: boolean = false) => {
    try {
      saveWatchProgress({
        mediaType: resolvedMediaType,
        animeId,
        animeTitle: animeTitle || 'Anime',
        poster: poster || '',
        episodeId,
        episodeTitle: episodeTitle || 'Episode',
        progressSeconds: Math.max(1, Math.floor(current)),
        durationSeconds: Math.floor(dur || 1440),
        completed,
      });
    } catch (err) {
      console.error('Failed to save watch progress:', err);
    }
  };

  useEffect(() => {
    if (animeId && episodeId) {
      saveProgress(initialProgress || 1, duration || 1440, false);
    }
  }, [animeId, episodeId, streamUrl]);

  useEffect(() => {
    if (initialProgress > 10 && !activeIsIframe && videoRef.current) {
      videoRef.current.currentTime = initialProgress;
    }
  }, [initialProgress, activeIsIframe]);

  useEffect(() => {
    if (!activeIsIframe || !animeId || !episodeId) return;

    let elapsed = 0;
    const interval = setInterval(() => {
      elapsed += 5;
      saveProgress((initialProgress || 0) + elapsed, duration || 1440, false);
    }, 5000);

    return () => clearInterval(interval);
  }, [activeIsIframe, animeId, episodeId, initialProgress, duration, resolvedMediaType]);

  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().catch(console.error);
    } else {
      document.exitFullscreen().catch(console.error);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (!activeIsIframe && videoRef.current) {
          if (videoRef.current.paused) videoRef.current.play();
          else videoRef.current.pause();
        }
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [duration, activeIsIframe]);

  const handleResumePlayback = () => {
    if (!activeIsIframe && videoRef.current) {
      videoRef.current.currentTime = initialProgress;
      videoRef.current.play();
    }
    setShowResumePrompt(false);
    showToast(`Melanjutkan dari ${formatDuration(initialProgress)}`, 'info');
  };

  return (
    <div className="space-y-4">
      {showResumePrompt && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#19191B] border border-white/[0.1]">
          <div className="flex items-center gap-3 text-sm text-[#A1A1A6]">
            <Clock className="w-4 h-4 text-[#85858B] shrink-0" strokeWidth={1.5} />
            <span>
              Terakhir ditonton di{' '}
              <span className="font-mono tabular-nums text-[#EDEDEC]">
                {formatDuration(initialProgress)}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResumePlayback}
              className="h-9 px-4 rounded-lg bg-[#EDEDEC] hover:bg-white text-[#141415] font-medium text-xs transition-colors duration-150"
            >
              Lanjutkan
            </button>
            <button
              type="button"
              onClick={() => setShowResumePrompt(false)}
              className="h-9 px-3 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#A1A1A6] hover:text-[#EDEDEC] text-xs font-medium border border-white/[0.08] transition-colors duration-150"
            >
              Abaikan
            </button>
          </div>
        </div>
      )}

      <div
        ref={playerContainerRef}
        className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/[0.08]"
      >
        {effectiveUrl ? (
          activeIsIframe ? (
            <iframe
              key={effectiveUrl}
              src={effectiveUrl}
              className="w-full h-full border-0"
              allowFullScreen
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              referrerPolicy="no-referrer"
              title={`${animeTitle} - ${episodeTitle}`}
            />
          ) : (
            <video
              key={effectiveUrl}
              ref={videoRef}
              src={effectiveUrl}
              controls
              playsInline
              autoPlay
              className="w-full h-full object-contain"
              onTimeUpdate={() => {
                if (videoRef.current) {
                  setCurrentTime(videoRef.current.currentTime);
                  setDuration(videoRef.current.duration || 0);
                }
              }}
              onError={() => {
                if (fallbackUrl && !useFallbackIframe) {
                  setUseFallbackIframe(true);
                  showToast('Stream langsung gagal, beralih ke mode embed', 'info');
                } else {
                  showToast('Server gagal memutar video, pilih mirror lain di bawah', 'error');
                }
              }}
              onEnded={() => {
                setIsEnded(true);
                saveProgress(duration || currentTime, duration, true);
                if (onEpisodeCompleted) onEpisodeCompleted();
              }}
            />
          )
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-[#85858B] gap-3">
            <Play className="w-8 h-8 text-[#85858B]" strokeWidth={1.5} />
            <span className="text-sm">Memuat video</span>
          </div>
        )}

        {isEnded && (
          <div className="absolute inset-0 bg-[#0E0E10]/90 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 space-y-4">
            <h3 className="text-xl font-medium text-[#EDEDEC]">Episode selesai</h3>
            <p className="text-sm text-[#A1A1A6] max-w-sm">
              Tayangan episode ini telah selesai diputar
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.currentTime = 0;
                    videoRef.current.play();
                    setIsEnded(false);
                  }
                }}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#EDEDEC] text-sm font-medium border border-white/[0.08] transition-colors duration-150"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
                <span>Putar ulang</span>
              </button>

              {nextEpisodeId && (
                <a
                  href={`/watch/${animeId}/${nextEpisodeId}`}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#EDEDEC] hover:bg-white text-[#141415] text-sm font-medium transition-colors duration-150"
                >
                  <span>Episode berikutnya</span>
                  <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
