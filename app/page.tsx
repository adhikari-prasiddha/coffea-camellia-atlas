import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  HeartPulse,
  Leaf,
  Scale,
  Sprout,
} from 'lucide-react';
import { DataSourceBadge } from '@/components/DataSourceBadge';
import { TaxonomyExplorer } from '@/components/TaxonomyExplorer';
import { getBotanicalSpecies } from '@/lib/data-service';

const QUICK_MODULES = [
  {
    href: '/origins',
    title: 'Global Terroir Atlas',
    desc: 'Leaflet + OpenStreetMap coffee & tea belt map with sensory radar charts and climate health insights.',
    icon: Compass,
    accent: 'text-[#3B6E52]',
  },
  {
    href: '/seed-to-cup',
    title: 'Seed-to-Cup Agronomy',
    desc: '6-stage lifecycle from volcanic soil pH and selective harvesting to hermetic ocean freight & storage.',
    icon: Sprout,
    accent: 'text-[#C86D3B]',
  },
  {
    href: '/brew-and-recipes',
    title: 'Precision Brew Scaler',
    desc: 'Dynamic coffee/water/milk/dessert scaler across 16 preparations and 4 species mixes.',
    icon: Scale,
    accent: 'text-[#C86D3B]',
  },
  {
    href: '/health-calculator',
    title: 'Clinical Caffeine Calc',
    desc: 'Multi-condition safety limits, brew alerts, and 24-hour bloodstream clearance curve.',
    icon: HeartPulse,
    accent: 'text-[#3B6E52]',
  },
];

export default async function HomePage() {
  const { data: species, source } = await getBotanicalSpecies();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Editorial Hero */}
      <section className="rounded-3xl border border-[#E5DDD0] bg-gradient-to-br from-[#F4EDE1] via-[#FAF7F2] to-[#EEF3EE] p-6 shadow-sm sm:p-10 dark:border-[#3A2D27] dark:from-[#261D19] dark:via-[#1C1512] dark:to-[#18221D]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#C86D3B]/30 bg-white/80 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#A65529] uppercase dark:border-[#C86D3B]/40 dark:bg-[#261D19] dark:text-[#F0A479]">
            <Leaf className="h-3.5 w-3.5" />
            Botanical &amp; Clinical Monograph
          </span>
          <DataSourceBadge source={source} />
        </div>

        <h1 className="mt-5 max-w-3xl font-serif text-3xl leading-tight font-semibold tracking-tight text-[#221A16] sm:text-5xl dark:text-[#FAF7F2]">
          The Specialty Coffee &amp; Tea{' '}
          <span className="text-[#C86D3B]">Encyclopedia</span>, Agronomy Atlas &amp;{' '}
          <span className="text-[#3B6E52] dark:text-[#74B993]">Health Lab</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4E413B] sm:text-lg dark:text-[#D5C9BF]">
          Explore the botanical chemistry of <em>Rubiaceae</em> and <em>Theaceae</em>, inspect 12 high-elevation terroirs on an interactive world map, scale extraction recipes to the gram, and compute safe daily caffeine thresholds across 9 clinical profiles.
        </p>

        {/* Quick Module Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-white/90 p-4 transition-all hover:-translate-y-0.5 hover:border-[#C86D3B]/50 hover:shadow-md dark:border-[#3A2D27] dark:bg-[#261D19]/90"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Icon className={`h-5 w-5 ${mod.accent}`} />
                    <ArrowRight className="h-4 w-4 text-[#9A8B80] transition-transform group-hover:translate-x-0.5 group-hover:text-[#C86D3B]" />
                  </div>
                  <h2 className="mt-3 font-serif text-base font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                    {mod.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E5049] dark:text-[#B8A99E]">
                    {mod.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Module 1: Botanical Taxonomy Matrix */}
      <section className="mt-12">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#C86D3B] uppercase">
              Module 01 · Taxonomy &amp; Phytochemistry
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#221A16] sm:text-3xl dark:text-[#FAF7F2]">
              Botanical Family, Species &amp; Caffeine Matrix
            </h2>
          </div>
          <Link
            href="/taxonomy"
            className="text-sm font-medium text-[#3B6E52] hover:underline dark:text-[#8FD1AA]"
          >
            Open dedicated /taxonomy view →
          </Link>
        </div>

        <TaxonomyExplorer species={species} />
      </section>
    </div>
  );
}
