'use client';

import React, { useEffect } from 'react';
import { X, Youtube } from 'lucide-react';

interface TrailerModalProps {
  trailerKey: string | null;
  title?: string;
  onClose: () => void;
}

export default function TrailerModal({
  trailerKey,
  title,
  onClose,
}: TrailerModalProps) {
  useEffect(() => {
    if (!trailerKey) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [trailerKey, onClose]);

  if (!trailerKey) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title ? `Trailer ${title}` : 'Trailer'}
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl overflow-hidden bg-[#141415] border border-white/[0.12] shadow-[0_16px_48px_rgba(0,0,0,0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.08] bg-[#19191B]">
          <div className="flex items-center gap-2 text-sm font-medium text-[#EDEDEC] truncate">
            <Youtube className="w-4 h-4 text-[#85858B] shrink-0" strokeWidth={1.5} />
            <span className="truncate">{title ? `Trailer — ${title}` : 'Trailer resmi'}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-[#232325] border border-white/[0.08] font-mono text-xs text-[#85858B]">
              Esc
            </kbd>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup trailer"
              className="p-1.5 rounded-lg bg-[#232325] hover:bg-[#2B2B2F] text-[#A1A1A6] hover:text-[#EDEDEC] transition-colors duration-150"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
            title={title ? `Trailer ${title}` : 'Trailer'}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
