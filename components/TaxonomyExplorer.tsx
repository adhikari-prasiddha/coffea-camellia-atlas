'use client';

import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Coffee,
  Droplets,
  FlaskConical,
  Leaf,
  Mountain,
  Thermometer,
} from 'lucide-react';
import type { BotanicalSpecies, SpeciesCategory } from '@/types/database';

type FilterMode = 'all' | SpeciesCategory;

export function TaxonomyExplorer({ species }: { species: BotanicalSpecies[] }) {
  const [categoryFilter, setCategoryFilter] = useState<FilterMode>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [compareLeftId, setCompareLeftId] = useState<string>(
    species[0]?.id ?? '',
  );
  const [compareRightId, setCompareRightId] = useState<string>(
    species[4]?.id ?? species[1]?.id ?? '',
  );

  const filteredSpecies = useMemo(() => {
    if (categoryFilter === 'all') {
      return species;
    }
    return species.filter((item) => item.category === categoryFilter);
  }, [species, categoryFilter]);

  const leftSpecies = useMemo(
    () => species.find((s) => s.id === compareLeftId) ?? species[0],
    [species, compareLeftId],
  );
  const rightSpecies = useMemo(
    () => species.find((s) => s.id === compareRightId) ?? species[1] ?? species[0],
    [species, compareRightId],
  );

  const maxDryCaffeine = useMemo(
    () => Math.max(...species.map((s) => s.caffeine_mg_per_100g_dry), 4000),
    [species],
  );
  const maxCupCaffeine = useMemo(
    () => Math.max(...species.map((s) => s.caffeine_mg_per_cup_avg), 200),
    [species],
  );

  return (
    <div className="space-y-10">
      {/* Controls Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E5DDD0] bg-white/80 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-[#3A2D27] dark:bg-[#261D19]/90">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Botanical family filter">
          <button
            type="button"
            role="tab"
            aria-selected={categoryFilter === 'all'}
            onClick={() => setCategoryFilter('all')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              categoryFilter === 'all'
                ? 'bg-[#221A16] text-[#FAF7F2] dark:bg-[#C86D3B] dark:text-white'
                : 'bg-[#F2ECE1] text-[#5E5049] hover:bg-[#E7DEC9] dark:bg-[#1C1512] dark:text-[#C9BCB2] dark:hover:bg-[#322621]'
            }`}
          >
            <FlaskConical className="h-4 w-4" />
            All Families ({species.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={categoryFilter === 'coffee'}
            onClick={() => setCategoryFilter('coffee')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              categoryFilter === 'coffee'
                ? 'bg-[#C86D3B] text-white'
                : 'bg-[#F2ECE1] text-[#5E5049] hover:bg-[#E7DEC9] dark:bg-[#1C1512] dark:text-[#C9BCB2] dark:hover:bg-[#322621]'
            }`}
          >
            <Coffee className="h-4 w-4" />
            Coffee (Rubiaceae)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={categoryFilter === 'tea'}
            onClick={() => setCategoryFilter('tea')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              categoryFilter === 'tea'
                ? 'bg-[#3B6E52] text-white'
                : 'bg-[#F2ECE1] text-[#5E5049] hover:bg-[#E7DEC9] dark:bg-[#1C1512] dark:text-[#C9BCB2] dark:hover:bg-[#322621]'
            }`}
          >
            <Leaf className="h-4 w-4" />
            Tea (Theaceae)
          </button>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold tracking-wide uppercase transition-colors ${
              viewMode === 'cards'
                ? 'bg-[#C86D3B]/15 text-[#A65529] dark:bg-[#C86D3B]/25 dark:text-[#F0A479]'
                : 'text-[#5E5049] hover:bg-[#F2ECE1] dark:text-[#B8A99E] dark:hover:bg-[#1C1512]'
            }`}
          >
            Specimen Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold tracking-wide uppercase transition-colors ${
              viewMode === 'table'
                ? 'bg-[#C86D3B]/15 text-[#A65529] dark:bg-[#C86D3B]/25 dark:text-[#F0A479]'
                : 'text-[#5E5049] hover:bg-[#F2ECE1] dark:text-[#B8A99E] dark:hover:bg-[#1C1512]'
            }`}
          >
            Matrix Table
          </button>
        </div>
      </div>

      {/* Specimen Cards OR Comparison Table */}
      {viewMode === 'cards' ? (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredSpecies.map((item) => {
            const isCoffee = item.category === 'coffee';
            const dryPct = Math.min(
              100,
              Math.round((item.caffeine_mg_per_100g_dry / maxDryCaffeine) * 100),
            );
            const cupPct = Math.min(
              100,
              Math.round((item.caffeine_mg_per_cup_avg / maxCupCaffeine) * 100),
            );

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-[#3A2D27] dark:bg-[#261D19]"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase ${
                          isCoffee
                            ? 'bg-[#C86D3B]/12 text-[#A65529] dark:bg-[#C86D3B]/20 dark:text-[#F0A479]'
                            : 'bg-[#3B6E52]/12 text-[#2E5941] dark:bg-[#3B6E52]/25 dark:text-[#8FD1AA]'
                        }`}
                      >
                        {isCoffee ? (
                          <Coffee className="h-3 w-3" />
                        ) : (
                          <Leaf className="h-3 w-3" />
                        )}
                        {item.family} · Genus {item.genus}
                      </span>
                      <h3 className="mt-2 font-serif text-xl font-semibold italic text-[#221A16] dark:text-[#FAF7F2]">
                        {item.species_name}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCompareLeftId(item.id)}
                      className="rounded-lg border border-[#E5DDD0] px-2.5 py-1 text-xs font-medium text-[#5E5049] transition-colors hover:border-[#C86D3B] hover:text-[#C86D3B] dark:border-[#3A2D27] dark:text-[#C9BCB2]"
                    >
                      Compare
                    </button>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#4E413B] dark:text-[#D5C9BF]">
                    {item.flavor_profile}
                  </p>

                  {/* Varieties */}
                  <div className="mt-4">
                    <p className="text-[11px] font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]">
                      Key Cultivars &amp; Forms
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {item.varieties.map((variety) => (
                        <span
                          key={variety}
                          className="rounded-md bg-[#F2ECE1] px-2.5 py-1 text-xs font-medium text-[#3A2D27] dark:bg-[#1C1512] dark:text-[#E2D6CC]"
                        >
                          {variety}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Metrics & Compounds */}
                <div className="mt-6 space-y-4 border-t border-[#EFE7DA] pt-4 dark:border-[#3A2D27]">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-[#FAF7F2] p-3 dark:bg-[#1C1512]">
                      <div className="flex items-center gap-1.5 text-[#7A6A60] dark:text-[#A89A90]">
                        <Mountain className="h-3.5 w-3.5 text-[#3B6E52]" />
                        <span>Optimal Altitude</span>
                      </div>
                      <p className="mt-1 font-mono text-sm font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                        {item.optimal_altitude_min_m.toLocaleString()}–
                        {item.optimal_altitude_max_m.toLocaleString()} m
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FAF7F2] p-3 dark:bg-[#1C1512]">
                      <div className="flex items-center gap-1.5 text-[#7A6A60] dark:text-[#A89A90]">
                        <Thermometer className="h-3.5 w-3.5 text-[#C86D3B]" />
                        <span>Optimal Temp</span>
                      </div>
                      <p className="mt-1 font-mono text-sm font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                        {item.optimal_temp_min_c}°C – {item.optimal_temp_max_c}°C
                      </p>
                    </div>
                  </div>

                  {/* Caffeine Bars */}
                  <div className="space-y-2.5">
                    <div>
                      <div className="flex justify-between text-xs">
                        <span className="text-[#5E5049] dark:text-[#C9BCB2]">
                          Dry-Weight Caffeine (per 100g)
                        </span>
                        <span className="font-mono font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                          {item.caffeine_mg_per_100g_dry.toLocaleString()} mg
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#EFE7DA] dark:bg-[#1C1512]">
                        <div
                          className={`h-full rounded-full ${
                            isCoffee ? 'bg-[#C86D3B]' : 'bg-[#3B6E52]'
                          }`}
                          style={{ width: `${dryPct}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs">
                        <span className="text-[#5E5049] dark:text-[#C9BCB2]">
                          Brewed Cup Average (~240ml / standard serving)
                        </span>
                        <span className="font-mono font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                          {item.caffeine_mg_per_cup_avg} mg
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#EFE7DA] dark:bg-[#1C1512]">
                        <div
                          className="h-full rounded-full bg-[#8D5B4C] dark:bg-[#D98B5F]"
                          style={{ width: `${cupPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]">
                      Bioactive Compounds
                    </p>
                    <p className="mt-1 text-xs text-[#4E413B] dark:text-[#D5C9BF]">
                      {item.key_compounds.join(' · ')}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5DDD0] bg-white shadow-sm dark:border-[#3A2D27] dark:bg-[#261D19]">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5DDD0] bg-[#F2ECE1]/80 text-xs tracking-wider text-[#5E5049] uppercase dark:border-[#3A2D27] dark:bg-[#1C1512] dark:text-[#B8A99E]">
                <th className="px-4 py-3.5 font-semibold">Species</th>
                <th className="px-4 py-3.5 font-semibold">Family / Genus</th>
                <th className="px-4 py-3.5 font-semibold">Varieties</th>
                <th className="px-4 py-3.5 font-semibold">Dry Caffeine (100g)</th>
                <th className="px-4 py-3.5 font-semibold">Brewed Avg / Cup</th>
                <th className="px-4 py-3.5 font-semibold">Altitude (m)</th>
                <th className="px-4 py-3.5 font-semibold">Temp (°C)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DA] dark:divide-[#3A2D27]">
              {filteredSpecies.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-[#FAF7F2] dark:hover:bg-[#1F1713]"
                >
                  <td className="px-4 py-3.5 font-serif font-semibold italic text-[#221A16] dark:text-[#FAF7F2]">
                    {item.species_name}
                  </td>
                  <td className="px-4 py-3.5 text-[#5E5049] dark:text-[#C9BCB2]">
                    {item.family} · <em>{item.genus}</em>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#4E413B] dark:text-[#D5C9BF]">
                    {item.varieties.join(', ')}
                  </td>
                  <td className="px-4 py-3.5 font-mono font-semibold text-[#C86D3B]">
                    {item.caffeine_mg_per_100g_dry.toLocaleString()} mg
                  </td>
                  <td className="px-4 py-3.5 font-mono font-semibold text-[#3B6E52] dark:text-[#8FD1AA]">
                    {item.caffeine_mg_per_cup_avg} mg
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs">
                    {item.optimal_altitude_min_m}–{item.optimal_altitude_max_m}m
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs">
                    {item.optimal_temp_min_c}–{item.optimal_temp_max_c}°C
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Side-by-Side Species Comparator */}
      {leftSpecies && rightSpecies && (
        <section className="rounded-2xl border border-[#E5DDD0] bg-white p-6 shadow-sm dark:border-[#3A2D27] dark:bg-[#261D19]">
          <div className="flex flex-col gap-3 border-b border-[#EFE7DA] pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#3A2D27]">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C86D3B] uppercase">
                <ArrowLeftRight className="h-4 w-4" />
                Side-by-Side Species Comparator
              </div>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                Direct Botanical &amp; Alkaloid Comparison
              </h2>
              <p className="text-sm text-[#5E5049] dark:text-[#B8A99E]">
                Notice why dry tea leaves hold more caffeine by weight than roasted coffee, yet steep at far lower leaf mass per cup.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="compare-left"
                className="block text-xs font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]"
              >
                Specimen A
              </label>
              <select
                id="compare-left"
                value={leftSpecies.id}
                onChange={(e) => setCompareLeftId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-medium text-[#221A16] focus:border-[#C86D3B] focus:outline-none dark:border-[#3A2D27] dark:bg-[#1C1512] dark:text-[#FAF7F2]"
              >
                {species.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.species_name} ({s.family})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="compare-right"
                className="block text-xs font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]"
              >
                Specimen B
              </label>
              <select
                id="compare-right"
                value={rightSpecies.id}
                onChange={(e) => setCompareRightId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-medium text-[#221A16] focus:border-[#3B6E52] focus:outline-none dark:border-[#3A2D27] dark:bg-[#1C1512] dark:text-[#FAF7F2]"
              >
                {species.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.species_name} ({s.family})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              { item: leftSpecies, accent: 'border-[#C86D3B]/40 bg-[#FAF7F2] dark:bg-[#1C1512]' },
              { item: rightSpecies, accent: 'border-[#3B6E52]/40 bg-[#FAF7F2] dark:bg-[#1C1512]' },
            ].map(({ item, accent }, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className={`rounded-xl border p-5 ${accent}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-lg font-semibold italic text-[#221A16] dark:text-[#FAF7F2]">
                    {item.species_name}
                  </h3>
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs text-[#5E5049] dark:bg-[#261D19] dark:text-[#C9BCB2]">
                    {item.family}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-[#7A6A60] dark:text-[#A89A90]">Dry Caffeine (100g)</dt>
                    <dd className="mt-0.5 font-mono text-base font-bold text-[#C86D3B]">
                      {item.caffeine_mg_per_100g_dry.toLocaleString()} mg
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#7A6A60] dark:text-[#A89A90]">Avg Brewed Cup</dt>
                    <dd className="mt-0.5 font-mono text-base font-bold text-[#3B6E52] dark:text-[#8FD1AA]">
                      {item.caffeine_mg_per_cup_avg} mg
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#7A6A60] dark:text-[#A89A90]">Elevation Band</dt>
                    <dd className="mt-0.5 font-mono font-semibold">
                      {item.optimal_altitude_min_m}–{item.optimal_altitude_max_m} m
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#7A6A60] dark:text-[#A89A90]">Climate Temp</dt>
                    <dd className="mt-0.5 font-mono font-semibold">
                      {item.optimal_temp_min_c}–{item.optimal_temp_max_c}°C
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 border-t border-[#E5DDD0] pt-3 text-xs dark:border-[#3A2D27]">
                  <p className="flex items-center gap-1.5 font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                    <Droplets className="h-3.5 w-3.5 text-[#C86D3B]" />
                    Key Phytochemicals
                  </p>
                  <p className="mt-1 text-[#5E5049] dark:text-[#C9BCB2]">
                    {item.key_compounds.join(', ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
