'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import {
  CloudRain,
  Compass,
  Filter,
  HeartPulse,
  MapPin,
  Mountain,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Thermometer,
  X,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { OriginTerroir } from '@/types/database';

const OriginsMapClient = dynamic(() => import('./OriginsMapClient'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] w-full flex-col items-center justify-center rounded-2xl border border-[#E5DDD0] bg-[#EFE7DA]/60 sm:h-[490px] dark:border-[#3A2D27] dark:bg-[#261D19]">
      <Compass className="h-8 w-8 animate-spin text-[#C86D3B]" />
      <p className="mt-3 text-sm font-medium text-[#5E5049] dark:text-[#C9BCB2]">
        Loading OpenStreetMap Terroir Atlas…
      </p>
    </div>
  ),
});

const QUICK_FLAVOR_CHIPS = [
  'All Notes',
  'Floral / Jasmine',
  'Citrus / Berry',
  'Chocolate / Nut',
  'Spice / Cedar',
  'Umami / Tea',
];

export function OriginsExplorer({ origins }: { origins: OriginTerroir[] }) {
  const [minAltitude, setMinAltitude] = useState<number>(0);
  const [maxTemp, setMaxTemp] = useState<number>(30);
  const [flavorChip, setFlavorChip] = useState<string>('All Notes');
  const [flavorQuery, setFlavorQuery] = useState<string>('');
  const [drawerOrigin, setDrawerOrigin] = useState<OriginTerroir | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOrigin(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredOrigins = useMemo(() => {
    return origins.filter((origin) => {
      const meetsAltitude = origin.altitude_max_m >= minAltitude;
      const meetsTemp = origin.avg_temp_c <= maxTemp;

      const joinedNotes = [
        ...origin.tasting_notes,
        ...origin.dominant_species,
        origin.country,
        origin.region,
      ]
        .join(' ')
        .toLowerCase();

      const matchesQuery =
        flavorQuery.trim() === '' ||
        joinedNotes.includes(flavorQuery.trim().toLowerCase());

      let matchesChip = true;
      if (flavorChip === 'Floral / Jasmine') {
        matchesChip = /jasmine|bergamot|blossom|hibiscus|floral/.test(joinedNotes);
      } else if (flavorChip === 'Citrus / Berry') {
        matchesChip = /lemon|orange|grapefruit|currant|peach|apricot|tangerine|apple|muscatel/.test(
          joinedNotes,
        );
      } else if (flavorChip === 'Chocolate / Nut') {
        matchesChip = /chocolate|cocoa|cacao|hazelnut|almond|walnut|caramel|toffee/.test(
          joinedNotes,
        );
      } else if (flavorChip === 'Spice / Cedar') {
        matchesChip = /cedar|spice|cardamom|cinnamon|tobacco|molasses/.test(joinedNotes);
      } else if (flavorChip === 'Umami / Tea') {
        matchesChip = /umami|nori|edamame|muscatel|camellia/.test(joinedNotes);
      }

      return meetsAltitude && meetsTemp && matchesQuery && matchesChip;
    });
  }, [origins, minAltitude, maxTemp, flavorChip, flavorQuery]);

  const radarData = useMemo(() => {
    if (!drawerOrigin) {
      return [];
    }
    const s = drawerOrigin.sensory_scores;
    return [
      { attribute: 'Acidity', score: s.acidity },
      { attribute: 'Body', score: s.body },
      { attribute: 'Sweetness', score: s.sweetness },
      { attribute: 'Aroma', score: s.aroma },
      { attribute: 'Bitterness', score: s.bitterness },
    ];
  }, [drawerOrigin]);

  const resetFilters = () => {
    setMinAltitude(0);
    setMaxTemp(30);
    setFlavorChip('All Notes');
    setFlavorQuery('');
  };

  return (
    <div className="space-y-8">
      {/* Filter Controls */}
      <section className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-sm dark:border-[#3A2D27] dark:bg-[#261D19]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE7DA] pb-4 dark:border-[#3A2D27]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#221A16] dark:text-[#FAF7F2]">
            <Filter className="h-4 w-4 text-[#C86D3B]" />
            <span>Filter Origins by Elevation, Climate &amp; Flavor Profile</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#5E5049] dark:text-[#C9BCB2]">
              Showing {filteredOrigins.length} of {origins.length} terroirs
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] px-2.5 py-1 text-xs font-medium text-[#5E5049] hover:border-[#C86D3B] hover:text-[#C86D3B] dark:border-[#3A2D27] dark:text-[#C9BCB2]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {/* Altitude Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="altitude-slider" className="font-semibold text-[#4E413B] dark:text-[#D5C9BF]">
                Minimum Peak Altitude
              </label>
              <span className="font-mono font-semibold text-[#3B6E52] dark:text-[#8FD1AA]">
                ≥ {minAltitude.toLocaleString()} m
              </span>
            </div>
            <input
              id="altitude-slider"
              type="range"
              min={0}
              max={2500}
              step={100}
              value={minAltitude}
              onChange={(e) => setMinAltitude(Number(e.target.value))}
              className="mt-2 w-full accent-[#3B6E52]"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-[#7A6A60] dark:text-[#A89A90]">
              <span>0 m</span>
              <span>1,250 m</span>
              <span>2,500 m</span>
            </div>
          </div>

          {/* Temperature Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="temp-slider" className="font-semibold text-[#4E413B] dark:text-[#D5C9BF]">
                Max Mean Annual Temp
              </label>
              <span className="font-mono font-semibold text-[#C86D3B]">
                ≤ {maxTemp}°C
              </span>
            </div>
            <input
              id="temp-slider"
              type="range"
              min={15}
              max={30}
              step={0.5}
              value={maxTemp}
              onChange={(e) => setMaxTemp(Number(e.target.value))}
              className="mt-2 w-full accent-[#C86D3B]"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-[#7A6A60] dark:text-[#A89A90]">
              <span>15°C (Cool)</span>
              <span>22°C</span>
              <span>30°C (Tropical)</span>
            </div>
          </div>

          {/* Flavor Search */}
          <div>
            <label
              htmlFor="flavor-search"
              className="block text-xs font-semibold text-[#4E413B] dark:text-[#D5C9BF]"
            >
              Search Tasting Note or Country
            </label>
            <input
              id="flavor-search"
              type="text"
              value={flavorQuery}
              onChange={(e) => setFlavorQuery(e.target.value)}
              placeholder="e.g. Bergamot, Nepal, Umami, Cocoa…"
              className="mt-2 w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3 py-2 text-sm text-[#221A16] placeholder:text-[#9A8B80] focus:border-[#C86D3B] focus:outline-none dark:border-[#3A2D27] dark:bg-[#1C1512] dark:text-[#FAF7F2]"
            />
          </div>
        </div>

        {/* Flavor Note Chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_FLAVOR_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setFlavorChip(chip)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                flavorChip === chip
                  ? 'bg-[#C86D3B] text-white'
                  : 'bg-[#F2ECE1] text-[#5E5049] hover:bg-[#E5DDD0] dark:bg-[#1C1512] dark:text-[#C9BCB2] dark:hover:bg-[#322621]'
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Leaflet Map */}
      <section className="overflow-hidden rounded-2xl border border-[#E5DDD0] bg-white p-3 shadow-sm dark:border-[#3A2D27] dark:bg-[#261D19]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-2">
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-3 w-3 rounded-full bg-[#C86D3B]" />
              Coffee Origins
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-3 w-3 rounded-full bg-[#3B6E52]" />
              Tea &amp; Dual Coffee/Tea Regions
            </span>
          </div>
          <p className="text-xs text-[#7A6A60] dark:text-[#A89A90]">
            Click any pin on the map or card below to open the Sensory &amp; Health Terroir Drawer.
          </p>
        </div>

        <OriginsMapClient
          origins={filteredOrigins}
          selectedOriginId={drawerOrigin?.id ?? null}
          onSelectOrigin={(origin) => setDrawerOrigin(origin)}
        />
      </section>

      {/* Origin Cards Grid */}
      {filteredOrigins.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D6CBB9] p-10 text-center dark:border-[#3A2D27]">
          <p className="font-serif text-lg font-semibold text-[#221A16] dark:text-[#FAF7F2]">
            No terroirs match those exact filters.
          </p>
          <p className="mt-1 text-sm text-[#5E5049] dark:text-[#B8A99E]">
            Lower the altitude slider or clear the tasting note query to inspect all 12 Coffee &amp; Tea Belt regions.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-[#C86D3B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A65529]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredOrigins.map((origin) => {
            const hasTea = origin.dominant_species.some((s) =>
              s.toLowerCase().includes('camellia'),
            );
            return (
              <button
                key={origin.id}
                type="button"
                onClick={() => setDrawerOrigin(origin)}
                className="group flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#C86D3B]/60 hover:shadow-md dark:border-[#3A2D27] dark:bg-[#261D19]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase ${
                          hasTea
                            ? 'bg-[#3B6E52]/12 text-[#2E5941] dark:bg-[#3B6E52]/25 dark:text-[#8FD1AA]'
                            : 'bg-[#C86D3B]/12 text-[#A65529] dark:bg-[#C86D3B]/20 dark:text-[#F0A479]'
                        }`}
                      >
                        <MapPin className="h-3 w-3" />
                        {origin.country}
                      </span>
                      <h3 className="mt-2 font-serif text-xl font-semibold text-[#221A16] group-hover:text-[#C86D3B] dark:text-[#FAF7F2]">
                        {origin.region}
                      </h3>
                    </div>
                    <span className="rounded-lg bg-[#F2ECE1] px-2.5 py-1 font-mono text-xs font-semibold text-[#3A2D27] dark:bg-[#1C1512] dark:text-[#E2D6CC]">
                      {origin.altitude_min_m}–{origin.altitude_max_m}m
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[#5E5049] dark:text-[#B8A99E]">
                    {origin.climate_zone} · {origin.avg_temp_c}°C · {origin.rainfall_mm} mm/yr
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {origin.tasting_notes.map((note) => (
                      <span
                        key={note}
                        className="rounded-md bg-[#FAF7F2] px-2 py-0.5 text-xs font-medium text-[#4E413B] ring-1 ring-[#E5DDD0] dark:bg-[#1C1512] dark:text-[#D5C9BF] dark:ring-[#3A2D27]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EFE7DA] pt-3 text-xs font-semibold text-[#C86D3B] dark:border-[#3A2D27]">
                  <span>Inspect Sensory Radar &amp; Health Benefits</span>
                  <span aria-hidden="true">→</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Terroir Detail Drawer */}
      {drawerOrigin && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="terroir-drawer-title"
          onClick={() => setDrawerOrigin(null)}
        >
          <div
            className="relative h-full w-full max-w-xl overflow-y-auto border-l border-[#E5DDD0] bg-[#FAF7F2] p-6 shadow-2xl sm:p-8 dark:border-[#3A2D27] dark:bg-[#1C1512]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E5DDD0] pb-4 dark:border-[#3A2D27]">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#C86D3B] uppercase">
                  {drawerOrigin.country} · {drawerOrigin.climate_zone}
                </p>
                <h2
                  id="terroir-drawer-title"
                  className="mt-1 font-serif text-2xl font-semibold text-[#221A16] sm:text-3xl dark:text-[#FAF7F2]"
                >
                  {drawerOrigin.region}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOrigin(null)}
                aria-label="Close terroir drawer"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5DDD0] bg-white text-[#3A2D27] hover:border-[#C86D3B] dark:border-[#3A2D27] dark:bg-[#261D19] dark:text-[#FAF7F2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Climate & Elevation Metrics */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#E5DDD0] bg-white p-3 dark:border-[#3A2D27] dark:bg-[#261D19]">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7A6A60] dark:text-[#A89A90]">
                  <Mountain className="h-3.5 w-3.5 text-[#3B6E52]" />
                  Elevation
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-[#221A16] dark:text-[#FAF7F2]">
                  {drawerOrigin.altitude_min_m}–{drawerOrigin.altitude_max_m}m
                </p>
              </div>
              <div className="rounded-xl border border-[#E5DDD0] bg-white p-3 dark:border-[#3A2D27] dark:bg-[#261D19]">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7A6A60] dark:text-[#A89A90]">
                  <Thermometer className="h-3.5 w-3.5 text-[#C86D3B]" />
                  Avg Temp
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-[#221A16] dark:text-[#FAF7F2]">
                  {drawerOrigin.avg_temp_c}°C
                </p>
              </div>
              <div className="rounded-xl border border-[#E5DDD0] bg-white p-3 dark:border-[#3A2D27] dark:bg-[#261D19]">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7A6A60] dark:text-[#A89A90]">
                  <CloudRain className="h-3.5 w-3.5 text-[#3B6E52]" />
                  Rainfall
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-[#221A16] dark:text-[#FAF7F2]">
                  {drawerOrigin.rainfall_mm} mm
                </p>
              </div>
            </div>

            {/* Dominant Species & Local Methods */}
            <div className="mt-5 space-y-3 rounded-2xl border border-[#E5DDD0] bg-white p-4 dark:border-[#3A2D27] dark:bg-[#261D19]">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]">
                  Cultivated Species &amp; Cultivars
                </p>
                <p className="mt-1 text-sm font-medium text-[#221A16] dark:text-[#FAF7F2]">
                  {drawerOrigin.dominant_species.join(' · ')}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]">
                  Traditional Consumption Methods
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {drawerOrigin.local_consumption_methods.map((method) => (
                    <span
                      key={method}
                      className="rounded-lg bg-[#F2ECE1] px-2.5 py-1 text-xs font-medium text-[#3A2D27] dark:bg-[#1C1512] dark:text-[#E2D6CC]"
                    >
                      {method}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Recharts Sensory RadarChart */}
            <div className="mt-5 rounded-2xl border border-[#E5DDD0] bg-white p-4 dark:border-[#3A2D27] dark:bg-[#261D19]">
              <h3 className="font-serif text-lg font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                Cup Sensory Architecture (1–10)
              </h3>
              <div className="mt-2 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="74%" data={radarData}>
                    <PolarGrid stroke="#D6CBB9" strokeOpacity={0.6} />
                    <PolarAngleAxis
                      dataKey="attribute"
                      tick={{ fill: '#8C7A6F', fontSize: 12, fontWeight: 600 }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 10]}
                      tick={{ fontSize: 10, fill: '#9A8B80' }}
                    />
                    <Radar
                      name={drawerOrigin.region}
                      dataKey="score"
                      stroke="#C86D3B"
                      fill="#C86D3B"
                      fillOpacity={0.38}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#261D19',
                        borderColor: '#3A2D27',
                        borderRadius: '10px',
                        color: '#FAF7F2',
                        fontSize: '12px',
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Dedicated Local Climate & Altitude Health Benefits Panel */}
            <div className="mt-5 rounded-2xl border border-[#3B6E52]/35 bg-[#3B6E52]/8 p-5 dark:border-[#4F8C6A]/40 dark:bg-[#3B6E52]/15">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#2E5941] uppercase dark:text-[#8FD1AA]">
                <HeartPulse className="h-4 w-4" />
                Local Climate &amp; Altitude Health Benefits
              </div>

              <div className="mt-4 space-y-3.5 text-sm leading-relaxed">
                <div>
                  <p className="flex items-center gap-1.5 font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                    <Mountain className="h-4 w-4 text-[#3B6E52]" />
                    Altitude Phytochemical Concentration
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4E413B] dark:text-[#D5C9BF]">
                    {drawerOrigin.climate_altitude_health_benefits.altitude_benefit}
                  </p>
                </div>

                <div>
                  <p className="flex items-center gap-1.5 font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                    <Thermometer className="h-4 w-4 text-[#C86D3B]" />
                    Regional Thermoregulation &amp; Climate Pairing
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4E413B] dark:text-[#D5C9BF]">
                    {
                      drawerOrigin.climate_altitude_health_benefits
                        .temperature_thermoregulation
                    }
                  </p>
                </div>

                <div>
                  <p className="flex items-center gap-1.5 font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                    <ShieldCheck className="h-4 w-4 text-[#3B6E52]" />
                    Antioxidant &amp; Polyphenol Profile
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4E413B] dark:text-[#D5C9BF]">
                    {drawerOrigin.climate_altitude_health_benefits.antioxidant_profile}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-[#7A6A60] dark:text-[#A89A90]">
              <Sparkles className="h-3.5 w-3.5 text-[#C86D3B]" />
              <span>
                Coordinates: {drawerOrigin.latitude.toFixed(4)}°, {drawerOrigin.longitude.toFixed(4)}°
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
