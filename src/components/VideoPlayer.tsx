'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  RotateCcw,
  ChevronRight,
  Clock,
} from 'lucide-react';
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
    mediaType || (episodeId === 'full-movie' || episodeTitle.toLowerCase().includes('movie') ? 'movie' : 'anime');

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

  // 1. Immediately record to history as soon as user opens this episode / movie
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

  // 2. Periodic progress tracking while watching in iframe mode
  useEffect(() => {
    if (!activeIsIframe || !animeId || !episodeId) return;

    let elapsed = 0;
    const interval = setInterval(() => {
      elapsed += 5;
      saveProgress((initialProgress || 0) + elapsed, duration || 1440, false);
    }, 5000);

    return () => clearInterval(interval);
  }, [activeIsIframe, animeId, episodeId, initialProgress, duration, resolvedMediaType]);

  // Keyboard Shortcuts handler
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

  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().catch(console.error);
    } else {
      document.exitFullscreen().catch(console.error);
    }
  };

  const handleResumePlayback = () => {
    if (!activeIsIframe && videoRef.current) {
      videoRef.current.currentTime = initialProgress;
      videoRef.current.play();
    }
    setShowResumePrompt(false);
    showToast(`Melanjutkan tayangan dari ${formatDuration(initialProgress)}`, 'info');
  };

  return (
    <div className="space-y-4">
      {/* Resume Banner if initialProgress exists */}
      {showResumePrompt && (
        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-red-950/80 border border-red-500/40 text-red-200 shadow-xl animate-in fade-in">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-red-400 shrink-0" />
            <span className="text-sm font-medium">
              Terakhir ditonton sampai posisi <strong>{formatDuration(initialProgress)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleResumePlayback}
              className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition-colors"
            >
              Resume Playback
            </button>
            <button
              onClick={() => setShowResumePrompt(false)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs hover:bg-slate-700"
            >
              Abaikan
            </button>
          </div>
        </div>
      )}

      {/* Main Video Player Container */}
      <div
        ref={playerContainerRef}
        className="relative aspect-video w-full rounded-3xl overflow-hidden bg-black border border-slate-800 shadow-2xl group"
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
                  showToast('Stream langsung gagal dimuat, beralih ke mode embed...', 'info');
                } else {
                  showToast('Server gagal memutar video, silakan pilih mirror lain di bawah.', 'error');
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
          <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-3">
            <Play className="w-12 h-12 text-slate-700 animate-pulse" />
            <span className="text-sm">Memuat stream video...</span>
          </div>
        )}

        {/* End of Episode Completed Overlay */}
        {isEnded && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 space-y-4">
            <h3 className="text-2xl font-extrabold text-white">Episode Selesai</h3>
            <p className="text-sm text-slate-400 max-w-sm">
              Kamu telah menyelesaikan tayangan episode ini.
            </p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.currentTime = 0;
                    videoRef.current.play();
                    setIsEnded(false);
                  }
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold"
              >
                <RotateCcw className="w-4 h-4" />
                Putar Ulang
              </button>

              {nextEpisodeId && (
                <a
                  href={`/watch/${animeId}/${nextEpisodeId}`}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold shadow-lg shadow-red-600/30"
                >
                  <span>Episode Selanjutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
