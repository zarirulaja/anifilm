'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Play,
  Search,
  Heart,
  History,
  Flame,
  CheckCircle,
  CalendarDays,
  Menu,
  X,
  Film,
  Tv,
} from 'lucide-react';
import ModeSwitcher from '@/components/ModeSwitcher';
import { useMediaMode } from '@/context/MediaModeContext';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { mode } = useMediaMode();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { name: 'Beranda', href: '/', icon: Play },
    {
      name: mode === 'anime' ? 'Ongoing' : 'Film',
      href: mode === 'anime' ? '/ongoing' : '/movies',
      icon: mode === 'anime' ? Flame : Film,
    },
    {
      name: mode === 'anime' ? 'Completed' : 'Series',
      href: mode === 'anime' ? '/completed' : '/series',
      icon: mode === 'anime' ? CheckCircle : Tv,
    },
    ...(mode === 'anime'
      ? [{ name: 'Jadwal', href: '/schedule', icon: CalendarDays }]
      : []),
    { name: 'Favorit', href: '/favorites', icon: Heart },
    { name: 'Riwayat', href: '/history', icon: History },
  ];

  const accentDotClass = mode === 'anime' ? 'bg-[#E5484D]' : 'bg-[#5B8DEF]';

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0E0E10]/95 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Flat Brand Mark + Wordmark */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="w-8 h-8 rounded-lg bg-[#19191B] border border-white/[0.1] flex items-center justify-center transition-colors duration-150 group-hover:bg-[#232325]">
              {mode === 'anime' ? (
                <Play className="w-4 h-4 text-[#EDEDEC]" strokeWidth={1.5} />
              ) : (
                <Film className="w-4 h-4 text-[#EDEDEC]" strokeWidth={1.5} />
              )}
            </div>
            <span className="font-medium text-base tracking-[-0.01em] text-[#EDEDEC] hidden sm:inline">
              {mode === 'anime' ? 'NontonAnime' : 'NontonFilm'}
            </span>
          </Link>

          {/* Mode Switcher */}
          <div className="flex items-center">
            <ModeSwitcher />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Navigasi utama">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 h-9 px-3 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#232325] text-[#EDEDEC] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                      : 'text-[#A1A1A6] hover:text-[#EDEDEC] hover:bg-[#19191B]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#EDEDEC]' : 'text-[#85858B]'
                    }`}
                    strokeWidth={1.5}
                  />
                  <span>{link.name}</span>
                  {isActive && (
                    <span className={`w-1.5 h-1.5 rounded-full ${accentDotClass}`} />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Search */}
          <div className="hidden md:flex items-center max-w-xs w-full">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <input
                type="text"
                placeholder={mode === 'anime' ? 'Cari anime' : 'Cari film'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 bg-[#19191B] text-sm text-[#EDEDEC] placeholder-[#85858B] rounded-lg pl-9 pr-3 border border-white/[0.08] focus:outline-none focus:border-white/[0.25] transition-colors duration-150"
              />
              <Search
                className="w-4 h-4 text-[#85858B] absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.5}
              />
            </form>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            className="lg:hidden p-2 rounded-lg text-[#A1A1A6] hover:text-[#EDEDEC] hover:bg-[#19191B] transition-colors duration-150"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/[0.08] bg-[#0E0E10] px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              placeholder={mode === 'anime' ? 'Cari anime' : 'Cari film'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 bg-[#19191B] text-sm text-[#EDEDEC] placeholder-[#85858B] rounded-lg pl-10 pr-4 border border-white/[0.08] focus:outline-none focus:border-white/[0.25] transition-colors duration-150"
            />
            <Search
              className="w-4 h-4 text-[#85858B] absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
            />
          </form>

          <nav className="flex flex-col gap-1" aria-label="Menu seluler">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between h-10 px-3 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#232325] text-[#EDEDEC]'
                      : 'text-[#A1A1A6] hover:text-[#EDEDEC] hover:bg-[#19191B]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${isActive ? 'text-[#EDEDEC]' : 'text-[#85858B]'}`}
                      strokeWidth={1.5}
                    />
                    <span>{link.name}</span>
                  </span>
                  {isActive && (
                    <span className={`w-1.5 h-1.5 rounded-full ${accentDotClass}`} />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
