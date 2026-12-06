import React from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-white/[0.08] bg-[#0E0E10] mt-16 py-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#19191B] border border-white/[0.1] flex items-center justify-center">
              <Play className="w-3.5 h-3.5 text-[#EDEDEC]" strokeWidth={1.5} />
            </div>
            <span className="font-medium text-sm text-[#EDEDEC]">NontonAnime</span>
          </div>

          <p className="text-xs text-[#85858B] text-center sm:text-left">
            Ruang tonton pribadi untuk anime, film, dan series
          </p>

          <nav className="flex items-center gap-6 text-xs font-medium text-[#A1A1A6]" aria-label="Footer">
            <Link href="/" className="hover:text-[#EDEDEC] transition-colors duration-150">
              Beranda
            </Link>
            <Link href="/ongoing" className="hover:text-[#EDEDEC] transition-colors duration-150">
              Ongoing
            </Link>
            <Link href="/completed" className="hover:text-[#EDEDEC] transition-colors duration-150">
              Completed
            </Link>
            <Link href="/schedule" className="hover:text-[#EDEDEC] transition-colors duration-150">
              Jadwal
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
