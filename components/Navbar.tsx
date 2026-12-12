'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Compass,
  HeartPulse,
  Home,
  Leaf,
  Menu,
  Moon,
  Scale,
  Sprout,
  Sun,
  X,
} from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: typeof Leaf;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/taxonomy', label: 'Botanical Matrix', shortLabel: 'Taxonomy', icon: Leaf },
  { href: '/origins', label: 'Terroir Atlas', shortLabel: 'Origins', icon: Compass },
  { href: '/seed-to-cup', label: 'Seed-to-Cup', shortLabel: 'Agronomy', icon: Sprout },
  { href: '/brew-and-recipes', label: 'Brew & Culinary', shortLabel: 'Brew Scaler', icon: Scale },
  { href: '/health-calculator', label: 'Health & Caffeine', shortLabel: 'Health Calc', icon: HeartPulse },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, mounted, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isRouteActive = (href: string) => {
    if (href === '/taxonomy' && pathname === '/') {
      return true;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DDD0] bg-[#FAF7F2]/92 backdrop-blur-md dark:border-[#3A2D27] dark:bg-[#1C1512]/92">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Go to homepage"
          title="Home"
          className="group flex items-center gap-3 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C86D3B] text-white shadow-xs transition-transform group-hover:scale-105 group-hover:bg-[#A65529]">
            <Home className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-base font-semibold tracking-tight text-[#221A16] sm:text-lg dark:text-[#FAF7F2]">
              Coffea &amp; Camellia
            </span>
            <span className="block text-[11px] font-medium tracking-[0.14em] text-[#5E5049] uppercase dark:text-[#B8A99E]">
              Roastery &amp; Botanical Apothecary
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#C86D3B]/14 text-[#A65529] dark:bg-[#C86D3B]/20 dark:text-[#F0A479]'
                    : 'text-[#5E5049] hover:bg-[#EFE7DA] hover:text-[#221A16] dark:text-[#C9BCB2] dark:hover:bg-[#2A201B] dark:hover:text-[#FAF7F2]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2D8C8] bg-[#F2ECE1] text-[#3A2D27] transition-colors hover:border-[#C86D3B] hover:text-[#C86D3B] dark:border-[#3A2D27] dark:bg-[#261D19] dark:text-[#E7DDD4] dark:hover:border-[#C86D3B]"
          >
            {mounted ? (
              theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )
            ) : (
              <Moon className="h-4 w-4 opacity-50" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2D8C8] bg-[#F2ECE1] text-[#3A2D27] lg:hidden dark:border-[#3A2D27] dark:bg-[#261D19] dark:text-[#E7DDD4]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E5DDD0] bg-[#FAF7F2] px-4 py-3 lg:hidden dark:border-[#3A2D27] dark:bg-[#1C1512]"
        >
          <div className="grid gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#C86D3B]/15 text-[#A65529] dark:bg-[#C86D3B]/20 dark:text-[#F0A479]'
                      : 'text-[#4E413B] hover:bg-[#F2ECE1] dark:text-[#D7CCC3] dark:hover:bg-[#261D19]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
