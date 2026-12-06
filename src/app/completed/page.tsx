'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import AnimeCard from '@/components/AnimeCard';
import AnimeCardSkeleton from '@/components/AnimeCardSkeleton';
import { AnimeSummary, Pagination } from '@/lib/anime/types';

function CompletedContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pageParam = Number(searchParams.get('page') || '1');

  const [animeList, setAnimeList] = useState<AnimeSummary[]>([]);
  const [pagination, setPagination] = useState<Pagination | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCompleted() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/anime/completed?page=${pageParam}`);
        const json = await res.json();
        if (json.success) {
          setAnimeList(json.data.animeList || []);
          setPagination(json.data.pagination);
        } else {
          setError(json.error || 'Gagal memuat data anime tamat');
        }
      } catch (err) {
        console.error('Completed page error:', err);
        setError('Gagal terhubung ke layanan anime');
      } finally {
        setLoading(false);
      }
    }

    fetchCompleted();
  }, [pageParam]);

  const handlePageChange = (newPage: number) => {
    router.push(`/completed?page=${newPage}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6 space-y-1">
        <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#EDEDEC]">
          Anime tamat
        </h1>
        <p className="text-sm text-[#A1A1A6]">
          Kumpulan serial anime yang telah selesai tayang
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#19191B] border border-white/[0.1] border-l-[3px] border-l-[#E5484D] text-[#EDEDEC] flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-[#E5484D] shrink-0" strokeWidth={1.5} />
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {loading
          ? Array.from({ length: 18 }).map((_, i) => <AnimeCardSkeleton key={i} />)
          : animeList.map((anime) => <AnimeCard key={anime.id} anime={anime} />)}
      </div>

      {pagination && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            type="button"
            disabled={!pagination.hasPrevPage || loading}
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            className="flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#19191B] text-xs font-medium text-[#EDEDEC] hover:bg-[#232325] disabled:opacity-40 border border-white/[0.08] transition-colors duration-150"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Sebelumnya</span>
          </button>

          <span className="h-9 px-4 flex items-center rounded-lg bg-[#0E0E10] font-mono text-xs tabular-nums text-[#85858B] border border-white/[0.08]">
            Halaman {pagination.currentPage} / {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={!pagination.hasNextPage || loading}
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            className="flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#19191B] text-xs font-medium text-[#EDEDEC] hover:bg-[#232325] disabled:opacity-40 border border-white/[0.08] transition-colors duration-150"
          >
            <span>Selanjutnya</span>
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function CompletedPage() {
  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 18 }).map((_, i) => (
            <AnimeCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <CompletedContent />
    </Suspense>
  );
}
