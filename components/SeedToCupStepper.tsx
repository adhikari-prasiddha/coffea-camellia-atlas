'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  PackageCheck,
  Scissors,
  Ship,
  Sprout,
  Sun,
} from 'lucide-react';
import type { CultivationStage } from '@/types/database';

const STAGE_ICONS = [Sprout, Sun, Scissors, Droplets, Ship, Archive];

export function SeedToCupStepper({ stages }: { stages: CultivationStage[] }) {
  const orderedStages = useMemo(
    () => [...stages].sort((a, b) => a.stage_order - b.stage_order),
    [stages],
  );
  const [activeOrder, setActiveOrder] = useState<number>(
    orderedStages[0]?.stage_order ?? 1,
  );
  const [selectedProcessIdx, setSelectedProcessIdx] = useState<number>(0);

  const activeStage = useMemo(
    () =>
      orderedStages.find((s) => s.stage_order === activeOrder) ??
      orderedStages[0],
    [orderedStages, activeOrder],
  );

  if (!activeStage) {
    return null;
  }

  const ActiveIcon =
    STAGE_ICONS[(activeStage.stage_order - 1) % STAGE_ICONS.length] ?? Sprout;

  const currentIdx = orderedStages.findIndex(
    (s) => s.stage_order === activeStage.stage_order,
  );

  return (
    <div className="space-y-8">
      {/* Interactive 6-Stage Stepper Bar */}
      <nav aria-label="Seed to cup lifecycle stages">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {orderedStages.map((stage, index) => {
            const Icon = STAGE_ICONS[index % STAGE_ICONS.length] ?? Sprout;
            const isActive = stage.stage_order === activeStage.stage_order;
            const isCompleted = stage.stage_order < activeStage.stage_order;

            return (
              <li key={stage.id}>
                <button
                  type="button"
                  onClick={() => setActiveOrder(stage.stage_order)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`flex h-full w-full flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                    isActive
                      ? 'border-[#C86D3B] bg-[#C86D3B]/12 shadow-sm dark:border-[#C86D3B] dark:bg-[#C86D3B]/18'
                      : isCompleted
                        ? 'border-[#3B6E52]/40 bg-[#3B6E52]/8 hover:border-[#3B6E52] dark:border-[#4F8C6A]/40 dark:bg-[#3B6E52]/12'
                        : 'border-[#E5DDD0] bg-white hover:border-[#C86D3B]/40 dark:border-[#3A2D27] dark:bg-[#261D19]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        isActive
                          ? 'bg-[#C86D3B] text-white'
                          : isCompleted
                            ? 'bg-[#3B6E52] text-white'
                            : 'bg-[#F2ECE1] text-[#5E5049] dark:bg-[#1C1512] dark:text-[#C9BCB2]'
                      }`}
                    >
                      0{stage.stage_order}
                    </span>
                    <Icon
                      className={`h-4 w-4 ${
                        isActive
                          ? 'text-[#C86D3B]'
                          : isCompleted
                            ? 'text-[#3B6E52] dark:text-[#8FD1AA]'
                            : 'text-[#8C7A6F]'
                      }`}
                    />
                  </div>
                  <p className="mt-3 font-serif text-sm font-semibold leading-snug text-[#221A16] dark:text-[#FAF7F2]">
                    {stage.stage_title}
                  </p>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Active Stage Detail Card */}
      <section className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-sm sm:p-8 dark:border-[#3A2D27] dark:bg-[#261D19]">
        <div className="flex flex-col gap-4 border-b border-[#EFE7DA] pb-6 sm:flex-row sm:items-start sm:justify-between dark:border-[#3A2D27]">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#C86D3B]/15 text-[#C86D3B]">
              <ActiveIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-mono text-xs font-semibold tracking-wider text-[#C86D3B] uppercase">
                Stage 0{activeStage.stage_order} of 0{orderedStages.length}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#221A16] sm:text-3xl dark:text-[#FAF7F2]">
                {activeStage.stage_title}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#4E413B] dark:text-[#D5C9BF]">
                {activeStage.summary}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={currentIdx <= 0}
              onClick={() => {
                const prev = orderedStages[currentIdx - 1];
                if (prev) setActiveOrder(prev.stage_order);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E5DDD0] px-3 py-2 text-xs font-semibold text-[#3A2D27] transition-colors hover:border-[#C86D3B] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3A2D27] dark:text-[#E2D6CC]"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <button
              type="button"
              disabled={currentIdx >= orderedStages.length - 1}
              onClick={() => {
                const next = orderedStages[currentIdx + 1];
                if (next) setActiveOrder(next.stage_order);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[#C86D3B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#A65529] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Optimal Environment Grid */}
        <div className="mt-6">
          <h3 className="text-xs font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]">
            Optimal Environmental &amp; Agronomic Parameters
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Soil / Medium pH', value: activeStage.optimal_environment.soil_ph },
              { label: 'Temperature Range', value: activeStage.optimal_environment.temp_range_c },
              { label: 'Relative Humidity', value: activeStage.optimal_environment.humidity_pct },
              { label: 'Moisture / Rainfall', value: activeStage.optimal_environment.rainfall_mm },
              { label: 'Canopy / Light Barrier', value: activeStage.optimal_environment.shade_pct },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-[#EFE7DA] bg-[#FAF7F2] p-3.5 dark:border-[#3A2D27] dark:bg-[#1C1512]"
              >
                <p className="text-[11px] font-medium text-[#7A6A60] dark:text-[#A89A90]">
                  {metric.label}
                </p>
                <p className="mt-1 font-mono text-xs font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Post-Harvest Processing Comparator (Stage 4) */}
        {activeStage.processing_variants && activeStage.processing_variants.length > 0 && (
          <div className="mt-8 rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2] p-5 dark:border-[#3A2D27] dark:bg-[#1C1512]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#3B6E52] uppercase dark:text-[#8FD1AA]">
                  Interactive Processing Method Comparator
                </p>
                <h3 className="mt-0.5 font-serif text-xl font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                  Washed vs. Natural vs. Honey vs. Wet-Hulled
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeStage.processing_variants.map((variant, idx) => (
                  <button
                    key={variant.name}
                    type="button"
                    onClick={() => setSelectedProcessIdx(idx)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selectedProcessIdx === idx
                        ? 'bg-[#3B6E52] text-white'
                        : 'bg-white text-[#4E413B] hover:bg-[#EFE7DA] dark:bg-[#261D19] dark:text-[#D5C9BF]'
                    }`}
                  >
                    {variant.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Highlighted Selected Variant */}
            {activeStage.processing_variants[selectedProcessIdx] && (
              <div className="mt-4 rounded-xl border border-[#3B6E52]/35 bg-white p-4 dark:border-[#4F8C6A]/40 dark:bg-[#261D19]">
                <h4 className="font-serif text-lg font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                  {activeStage.processing_variants[selectedProcessIdx].name}
                </h4>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-[#FAF7F2] p-3 text-xs dark:bg-[#1C1512]">
                    <span className="text-[#7A6A60] dark:text-[#A89A90]">Water Footprint</span>
                    <p className="mt-1 font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                      {activeStage.processing_variants[selectedProcessIdx].water_usage}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#FAF7F2] p-3 text-xs dark:bg-[#1C1512]">
                    <span className="text-[#7A6A60] dark:text-[#A89A90]">Fermentation Window</span>
                    <p className="mt-1 font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                      {activeStage.processing_variants[selectedProcessIdx].fermentation_hours}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#FAF7F2] p-3 text-xs dark:bg-[#1C1512]">
                    <span className="text-[#7A6A60] dark:text-[#A89A90]">Drying Duration</span>
                    <p className="mt-1 font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                      {activeStage.processing_variants[selectedProcessIdx].drying_days}
                    </p>
                  </div>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <p className="text-xs leading-relaxed text-[#3B6E52] dark:text-[#8FD1AA]">
                    <strong>Sensory Impact:</strong>{' '}
                    {activeStage.processing_variants[selectedProcessIdx].flavor_impact}
                  </p>
                  <p className="text-xs leading-relaxed text-[#A65529] dark:text-[#F0A479]">
                    <strong>Primary Defect Risk:</strong>{' '}
                    {activeStage.processing_variants[selectedProcessIdx].key_risk}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Transport & Storage Specs (Stages 5 & 6) */}
        {activeStage.transport_and_storage_specs && (
          <div className="mt-8 rounded-2xl border border-[#3B6E52]/35 bg-[#3B6E52]/8 p-5 dark:border-[#4F8C6A]/40 dark:bg-[#3B6E52]/15">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#2E5941] uppercase dark:text-[#8FD1AA]">
              <PackageCheck className="h-4 w-4" />
              Hermetic Moisture, Water Activity &amp; Packaging Specifications
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-white/90 p-3.5 dark:bg-[#1C1512]">
                <span className="text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                  Target Moisture Content
                </span>
                <p className="mt-1 font-mono text-xs font-bold text-[#221A16] dark:text-[#FAF7F2]">
                  {activeStage.transport_and_storage_specs.green_bean_moisture_pct}
                </p>
              </div>
              <div className="rounded-xl bg-white/90 p-3.5 dark:bg-[#1C1512]">
                <span className="text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                  Water Activity (aw)
                </span>
                <p className="mt-1 font-mono text-xs font-bold text-[#3B6E52] dark:text-[#8FD1AA]">
                  {activeStage.transport_and_storage_specs.water_activity_aw}
                </p>
              </div>
              <div className="rounded-xl bg-white/90 p-3.5 dark:bg-[#1C1512]">
                <span className="text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                  Temperature Vault
                </span>
                <p className="mt-1 font-mono text-xs font-bold text-[#221A16] dark:text-[#FAF7F2]">
                  {activeStage.transport_and_storage_specs.storage_temp_c}
                </p>
              </div>
              <div className="rounded-xl bg-white/90 p-3.5 dark:bg-[#1C1512]">
                <span className="text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                  Barrier Packaging
                </span>
                <p className="mt-1 text-xs font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                  {activeStage.transport_and_storage_specs.packaging_type}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs font-medium text-[#2E5941] dark:text-[#A7DEC0]">
              Shelf-Life Benchmark: {activeStage.transport_and_storage_specs.shelf_life_note}
            </p>
          </div>
        )}

        {/* Step-by-Step SOP + Critical Mistakes */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#EFE7DA] bg-[#FAF7F2] p-5 dark:border-[#3A2D27] dark:bg-[#1C1512]">
            <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-[#221A16] dark:text-[#FAF7F2]">
              <CheckCircle2 className="h-5 w-5 text-[#3B6E52]" />
              Field &amp; Mill Protocol Steps
            </h3>
            <ol className="mt-4 space-y-3">
              {activeStage.step_by_step_process.map((step, idx) => (
                <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-[#3A2D27] dark:text-[#D5C9BF]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B6E52]/15 font-mono text-[11px] font-bold text-[#3B6E52] dark:text-[#8FD1AA]">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-[#C86D3B]/30 bg-[#C86D3B]/8 p-5 dark:border-[#C86D3B]/35 dark:bg-[#C86D3B]/12">
            <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-[#9A4E25] dark:text-[#F4B08A]">
              <AlertTriangle className="h-5 w-5 text-[#C86D3B]" />
              Critical Mistakes to Avoid
            </h3>
            <ul className="mt-4 space-y-3">
              {activeStage.critical_mistakes_to_avoid.map((mistake) => (
                <li
                  key={mistake}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4E3629] dark:text-[#EAD8CD]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C86D3B]" />
                  <span>{mistake}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
