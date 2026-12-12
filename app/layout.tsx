import type { Metadata } from 'next';
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { Navbar } from '@/components/Navbar';
import { ThemeProvider } from '@/components/ThemeProvider';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Coffea & Camellia — Botanical Encyclopedia, Agronomy Atlas & Brew Lab',
  description:
    'Production-grade Coffee & Tea Botanical Matrix, Interactive Terroir Atlas, Seed-to-Cup Agronomy Guide, Precision Brew Ratio Scaler, and Clinical Caffeine Safety Calculator.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#C86D3B]/20 selection:text-[#A65529] dark:selection:text-[#F4B08A]">
        <ThemeProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-[#E5DDD0] bg-[#F2ECE1]/70 py-8 text-sm text-[#5E5049] dark:border-[#3A2D27] dark:bg-[#17110E] dark:text-[#A89A90]">
              <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                <div>
                  <p className="font-serif font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                    Coffea &amp; Camellia Botanical Apothecary
                  </p>
                  <p className="text-xs">
                    Zero-budget open-source atlas powered by Next.js, Supabase, Leaflet + OpenStreetMap, and EFSA/FDA reference thresholds.
                  </p>
                </div>
                <p className="text-xs">
                  Educational &amp; culinary reference only — not individualized medical diagnosis.
                </p>
              </div>
            </footer>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
