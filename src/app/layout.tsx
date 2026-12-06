import type { Metadata } from 'next';
import { Instrument_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ToastProvider } from '@/components/ui/Toast';
import { MediaModeProvider } from '@/context/MediaModeContext';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NontonAnime — Ruang Tonton Anime, Film & Series',
  description: 'Ruang tonton pribadi untuk menelusuri katalog, jadwal rilis, dan memutar anime maupun film serta series.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${instrumentSans.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen flex flex-col bg-[#141415] text-[#EDEDEC] font-sans antialiased selection:bg-[#EDEDEC] selection:text-[#141415]">
        <MediaModeProvider>
          <ToastProvider>
            <Navbar />
            <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children}
            </main>
            <Footer />
          </ToastProvider>
        </MediaModeProvider>
      </body>
    </html>
  );
}
