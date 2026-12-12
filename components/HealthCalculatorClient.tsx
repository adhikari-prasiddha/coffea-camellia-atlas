'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Coffee,
  HeartPulse,
  Info,
  Scale,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { calculateCaffeineSafety } from '@/lib/caffeine-engine';
import type {
  BrewAndCulinaryRecipe,
  CaffeineSensitivity,
  HealthConditionRule,
} from '@/types/database';

interface HealthCalculatorClientProps {
  rules: HealthConditionRule[];
  recipes: BrewAndCulinaryRecipe[];
}

const emptySubscribe = () => () => undefined;

export function HealthCalculatorClient({
  rules,
  recipes,
}: HealthCalculatorClientProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [ageYears, setAgeYears] = useState<number>(30);
  const [weightKg, setWeightKg] = useState<number>(70);
  const [sensitivity, setSensitivity] = useState<CaffeineSensitivity>('normal');
  const [bedtime, setBedtime] = useState<string>('22:30');
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(['healthy_adult']);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    recipes[8]?.id ?? recipes[0]?.id ?? '',
  );

  const orderedRules = useMemo(() => {
    const order = [
      'healthy_adult',
      'heart_hypertension',
      'kidney_ckd_stones',
      'gerd_acid_reflux',
      'anxiety_insomnia',
      'pregnancy_breastfeeding',
      'adolescent_under_18',
      'iron_deficiency_anemia',
      'type_2_diabetes',
    ];
    return [...rules].sort((a, b) => {
      const ia = order.indexOf(a.condition_slug);
      const ib = order.indexOf(b.condition_slug);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [rules]);

  const selectedRecipe = useMemo(
    () => recipes.find((r) => r.id === selectedRecipeId) ?? recipes[0],
    [recipes, selectedRecipeId],
  );

  const toggleCondition = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (slug === 'healthy_adult') {
        return ['healthy_adult'];
      }
      const withoutBaseline = prev.filter((s) => s !== 'healthy_adult');
      if (withoutBaseline.includes(slug)) {
        const next = withoutBaseline.filter((s) => s !== slug);
        return next.length === 0 ? ['healthy_adult'] : next;
      }
      return [...withoutBaseline, slug];
    });
  };

  const result = useMemo(() => {
    if (!selectedRecipe) {
      return null;
    }
    return calculateCaffeineSafety(
      {
        ageYears,
        weightKg,
        sensitivity,
        bedtime,
        selectedConditionSlugs: selectedSlugs,
        selectedRecipeId: selectedRecipe.id,
      },
      rules,
      selectedRecipe,
    );
  }, [ageYears, weightKg, sensitivity, bedtime, selectedSlugs, selectedRecipe, rules]);

  const activeRuleDetails = useMemo(() => {
    const effective = new Set(selectedSlugs);
    if (ageYears < 18) {
      effective.add('adolescent_under_18');
    }
    return orderedRules.filter((r) => effective.has(r.condition_slug));
  }, [orderedRules, selectedSlugs, ageYears]);

  if (!selectedRecipe || !result) {
    return null;
  }

  const bedtimePoint = result.decayCurve.find((p) => p.isBedtime);

  return (
    <div className="space-y-8">
      {/* Educational Medical Disclaimer Banner */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-[#3B6E52]/35 bg-[#3B6E52]/10 p-4 text-sm text-[#244734] dark:border-[#4F8C6A]/40 dark:bg-[#3B6E52]/18 dark:text-[#BDE3CD]"
      >
        <Stethoscope className="mt-0.5 h-5 w-5 shrink-0 text-[#3B6E52] dark:text-[#8FD1AA]" />
        <div>
          <p className="font-semibold">
            Educational Pharmacokinetic &amp; Clinical Reference (EFSA / FDA Thresholds)
          </p>
          <p className="mt-0.5 text-xs leading-relaxed opacity-90">
            Calculations follow European Food Safety Authority (EFSA) and U.S. FDA caffeine guidance alongside published clinical nutrition mechanisms. This tool is strictly informational and does not replace individualized physician, cardiologist, nephrologist, or OB/GYN advice.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Inputs Panel */}
        <section className="space-y-6 rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-sm lg:col-span-5 dark:border-[#3A2D27] dark:bg-[#261D19]">
          <div className="border-b border-[#EFE7DA] pb-4 dark:border-[#3A2D27]">
            <h2 className="font-serif text-xl font-semibold text-[#221A16] dark:text-[#FAF7F2]">
              Patient &amp; Consumption Profile
            </h2>
            <p className="mt-1 text-xs text-[#5E5049] dark:text-[#B8A99E]">
              When multiple conditions are selected, the engine enforces the strictest clinical ceiling across all conditions.
            </p>
          </div>

          {/* Age & Weight */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="calc-age"
                className="block text-xs font-semibold tracking-wider text-[#5E5049] uppercase dark:text-[#C9BCB2]"
              >
                Age (years)
              </label>
              <input
                id="calc-age"
                type="number"
                min={8}
                max={110}
                value={ageYears}
                onChange={(e) => setAgeYears(Math.max(8, Number(e.target.value) || 18))}
                className="mt-1.5 w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 font-mono text-sm font-semibold text-[#221A16] focus:border-[#C86D3B] focus:outline-none dark:border-[#3A2D27] dark:bg-[#1C1512] dark:text-[#FAF7F2]"
              />
              {ageYears < 18 && (
                <p className="mt-1 text-[11px] font-medium text-[#C86D3B]">
                  Under-18 rule auto-applied (3 mg/kg max 100mg).
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="calc-weight"
                className="block text-xs font-semibold tracking-wider text-[#5E5049] uppercase dark:text-[#C9BCB2]"
              >
                Body Weight (kg)
              </label>
              <input
                id="calc-weight"
                type="number"
                min={25}
                max={220}
                value={weightKg}
                onChange={(e) => setWeightKg(Math.max(25, Number(e.target.value) || 60))}
                className="mt-1.5 w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 font-mono text-sm font-semibold text-[#221A16] focus:border-[#C86D3B] focus:outline-none dark:border-[#3A2D27] dark:bg-[#1C1512] dark:text-[#FAF7F2]"
              />
            </div>
          </div>

          {/* Sensitivity + Bedtime */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-semibold tracking-wider text-[#5E5049] uppercase dark:text-[#C9BCB2]">
                Caffeine Sensitivity
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {(['low', 'normal', 'high'] as CaffeineSensitivity[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSensitivity(level)}
                    className={`rounded-xl px-2 py-2 text-xs font-semibold capitalize transition-colors ${
                      sensitivity === level
                        ? 'bg-[#C86D3B] text-white'
                        : 'bg-[#F2ECE1] text-[#5E5049] hover:bg-[#E5DDD0] dark:bg-[#1C1512] dark:text-[#C9BCB2]'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="calc-bedtime"
                className="block text-xs font-semibold tracking-wider text-[#5E5049] uppercase dark:text-[#C9BCB2]"
              >
                Usual Bedtime
              </label>
              <input
                id="calc-bedtime"
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value || '22:30')}
                className="mt-1.5 w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2 font-mono text-sm font-semibold text-[#221A16] focus:border-[#C86D3B] focus:outline-none dark:border-[#3A2D27] dark:bg-[#1C1512] dark:text-[#FAF7F2]"
              />
            </div>
          </div>

          {/* Preferred Drink / Brew Method */}
          <div>
            <label
              htmlFor="calc-recipe"
              className="block text-xs font-semibold tracking-wider text-[#5E5049] uppercase dark:text-[#C9BCB2]"
            >
              Preferred Drink / Brew Method
            </label>
            <select
              id="calc-recipe"
              value={selectedRecipe.id}
              onChange={(e) => setSelectedRecipeId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#DFD5C5] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-medium text-[#221A16] focus:border-[#C86D3B] focus:outline-none dark:border-[#3A2D27] dark:bg-[#1C1512] dark:text-[#FAF7F2]"
            >
              {recipes.map((recipe) => (
                <option key={recipe.id} value={recipe.id}>
                  {recipe.title} (~{recipe.est_caffeine_mg} mg / serving)
                </option>
              ))}
            </select>
          </div>

          {/* Multi-Select Health Conditions */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[#5E5049] uppercase dark:text-[#C9BCB2]">
                Health Conditions (Multi-Select)
              </span>
              <span className="font-mono text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                {activeRuleDetails.length} active
              </span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {orderedRules.map((rule) => {
                const isSelected =
                  selectedSlugs.includes(rule.condition_slug) ||
                  (ageYears < 18 && rule.condition_slug === 'adolescent_under_18');
                return (
                  <button
                    key={rule.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleCondition(rule.condition_slug)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                      isSelected
                        ? 'border-[#3B6E52] bg-[#3B6E52] text-white shadow-xs'
                        : 'border-[#DFD5C5] bg-[#FAF7F2] text-[#4E413B] hover:border-[#C86D3B] dark:border-[#3A2D27] dark:bg-[#1C1512] dark:text-[#D5C9BF]'
                    }`}
                  >
                    {rule.condition_name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Output & Clearance Curve */}
        <div className="space-y-6 lg:col-span-7">
          {/* Top Metrics Grid */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#C86D3B]/35 bg-white p-4 shadow-sm dark:border-[#C86D3B]/40 dark:bg-[#261D19]">
              <p className="text-[11px] font-semibold tracking-wider text-[#9A4E25] uppercase dark:text-[#F0A479]">
                Safe Daily Max
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#221A16] dark:text-[#FAF7F2]">
                {result.finalMaxDailyMg} mg
              </p>
              <p className="mt-1 text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                Single dose ≤ {result.finalMaxSingleDoseMg} mg
              </p>
            </div>

            <div className="rounded-2xl border border-[#3B6E52]/35 bg-white p-4 shadow-sm dark:border-[#4F8C6A]/40 dark:bg-[#261D19]">
              <p className="text-[11px] font-semibold tracking-wider text-[#2E5941] uppercase dark:text-[#8FD1AA]">
                Safe Servings / Day
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#221A16] dark:text-[#FAF7F2]">
                {result.safeMaxServingsPerDay}×
              </p>
              <p className="mt-1 text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                {selectedRecipe.title} ({result.caffeinePerServingMg} mg ea)
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-sm dark:border-[#3A2D27] dark:bg-[#261D19]">
              <p className="text-[11px] font-semibold tracking-wider text-[#5E5049] uppercase dark:text-[#C9BCB2]">
                Last Safe Intake
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#221A16] dark:text-[#FAF7F2]">
                {result.lastSafeIntakeTime}
              </p>
              <p className="mt-1 text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                {result.strictestCutoffHours}h before bedtime
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5DDD0] bg-white p-4 shadow-sm dark:border-[#3A2D27] dark:bg-[#261D19]">
              <p className="text-[11px] font-semibold tracking-wider text-[#5E5049] uppercase dark:text-[#C9BCB2]">
                At Bedtime
              </p>
              <p
                className={`mt-1 font-mono text-2xl font-bold ${
                  result.bedtimeSafe
                    ? 'text-[#3B6E52] dark:text-[#8FD1AA]'
                    : 'text-[#C86D3B]'
                }`}
              >
                {result.caffeineAtBedtimeMg} mg
              </p>
              <p className="mt-1 text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                t½ = {result.halfLifeHours}h clearance
              </p>
            </div>
          </div>

          {/* Alerts Panel */}
          {result.alerts.length > 0 && (
            <div className="space-y-3">
              {result.alerts.map((alert, idx) => {
                const isDanger = alert.severity === 'danger';
                const isWarning = alert.severity === 'warning';
                return (
                  <div
                    key={`${alert.conditionSlug}-${idx}`}
                    className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
                      isDanger
                        ? 'border-red-400/50 bg-red-50/90 text-red-950 dark:border-red-500/40 dark:bg-red-950/35 dark:text-red-100'
                        : isWarning
                          ? 'border-[#C86D3B]/45 bg-[#C86D3B]/12 text-[#5E2D12] dark:border-[#C86D3B]/45 dark:bg-[#C86D3B]/18 dark:text-[#FAD7C3]'
                          : 'border-[#3B6E52]/35 bg-[#3B6E52]/10 text-[#224532] dark:border-[#4F8C6A]/40 dark:bg-[#3B6E52]/18 dark:text-[#CBEBD8]'
                    }`}
                  >
                    {isDanger ? (
                      <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
                    ) : isWarning ? (
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C86D3B]" />
                    ) : (
                      <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#3B6E52] dark:text-[#8FD1AA]" />
                    )}
                    <div>
                      <p className="font-semibold">{alert.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed opacity-95">
                        {alert.message}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Safe Gram Ratio Card */}
          <section className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-sm dark:border-[#3A2D27] dark:bg-[#261D19]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-[#C86D3B]" />
                <h3 className="font-serif text-lg font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                  Safe Single-Dose Gram Ratio Card ({selectedRecipe.title})
                </h3>
              </div>
              <span className="rounded-full bg-[#F2ECE1] px-3 py-1 font-mono text-xs font-semibold text-[#3A2D27] dark:bg-[#1C1512] dark:text-[#E2D6CC]">
                Capped at ≤ {result.finalMaxSingleDoseMg} mg/dose
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-[#FAF7F2] p-3 dark:bg-[#1C1512]">
                <span className="text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                  Safe Coffee Dose
                </span>
                <p className="mt-0.5 font-mono text-lg font-bold text-[#C86D3B]">
                  {result.recommendedServingCoffeeG} g
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] p-3 dark:bg-[#1C1512]">
                <span className="text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                  Water Volume
                </span>
                <p className="mt-0.5 font-mono text-lg font-bold text-[#3B6E52] dark:text-[#8FD1AA]">
                  {result.recommendedServingWaterMl} ml
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] p-3 dark:bg-[#1C1512]">
                <span className="text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                  Milk / Cream
                </span>
                <p className="mt-0.5 font-mono text-lg font-bold text-[#221A16] dark:text-[#FAF7F2]">
                  {result.recommendedServingMilkMl} ml
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF7F2] p-3 dark:bg-[#1C1512]">
                <span className="text-[11px] text-[#7A6A60] dark:text-[#A89A90]">
                  Grind &amp; Temp
                </span>
                <p className="mt-0.5 font-mono text-xs font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                  {selectedRecipe.water_temp_c}°C · {selectedRecipe.grind_size.split('(')[0].trim()}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs text-[#5E5049] dark:text-[#B8A99E]">
              <strong>Limiting Factor(s):</strong> {result.limitingFactors.join(' · ')}
            </p>
          </section>

          {/* 24-Hour Caffeine Bloodstream Decay AreaChart */}
          <section className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-sm dark:border-[#3A2D27] dark:bg-[#261D19]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                  24-Hour Caffeine Bloodstream Clearance Curve
                </h3>
                <p className="text-xs text-[#5E5049] dark:text-[#B8A99E]">
                  Modeling an 8:00 AM serving of {selectedRecipe.title} with a {result.halfLifeHours}-hour hepatic half-life.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B6E52]/12 px-3 py-1 text-xs font-semibold text-[#2E5941] dark:bg-[#3B6E52]/25 dark:text-[#8FD1AA]">
                <Clock className="h-3.5 w-3.5" />
                Bedtime: {bedtime}
              </span>
            </div>

            <div className="mt-4 h-64 w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={result.decayCurve}
                    margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="caffeineAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C86D3B" stopOpacity={0.48} />
                        <stop offset="95%" stopColor="#C86D3B" stopOpacity={0.04} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D6CBB9" strokeOpacity={0.4} />
                    <XAxis
                      dataKey="clockLabel"
                      tick={{ fontSize: 10, fill: '#8C7A6F' }}
                      interval={3}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#8C7A6F' }}
                      unit="mg"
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
                    {bedtimePoint && (
                      <ReferenceLine
                        x={bedtimePoint.clockLabel}
                        stroke="#3B6E52"
                        strokeDasharray="4 4"
                        strokeWidth={2}
                        label={{
                          value: 'Bedtime',
                          position: 'top',
                          fill: '#3B6E52',
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      />
                    )}
                    <Area
                      type="monotone"
                      dataKey="caffeineMg"
                      name="Remaining Caffeine (mg)"
                      stroke="#C86D3B"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#caffeineAreaGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center rounded-xl bg-[#FAF7F2] text-xs text-[#7A6A60] dark:bg-[#1C1512]">
                  Rendering clearance curve…
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Clinical Mechanisms & Timing Guidance for Selected Conditions */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HeartPulse className="h-5 w-5 text-[#3B6E52]" />
          <h2 className="font-serif text-2xl font-semibold text-[#221A16] dark:text-[#FAF7F2]">
            Active Clinical Monographs &amp; Timing Guidance
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {activeRuleDetails.map((rule) => (
            <article
              key={rule.id}
              className="rounded-2xl border border-[#E5DDD0] bg-white p-5 shadow-sm dark:border-[#3A2D27] dark:bg-[#261D19]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-serif text-lg font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                  {rule.condition_name}
                </h3>
                <span className="rounded-lg bg-[#F2ECE1] px-2.5 py-1 font-mono text-xs font-semibold text-[#3A2D27] dark:bg-[#1C1512] dark:text-[#E2D6CC]">
                  ≤ {rule.max_daily_caffeine_mg} mg/d · {rule.cutoff_hours_before_bed}h cutoff
                </span>
              </div>

              <div className="mt-3 space-y-2.5 text-xs leading-relaxed">
                <p className="text-[#3B6E52] dark:text-[#8FD1AA]">
                  <strong className="inline-flex items-center gap-1">
                    <Coffee className="h-3.5 w-3.5" /> Recommended Species:
                  </strong>{' '}
                  {rule.recommended_species}
                </p>

                <p className="text-[#3A2D27] dark:text-[#D5C9BF]">
                  <strong className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#3B6E52]" /> Timing Guidance:
                  </strong>{' '}
                  {rule.timing_guidance}
                </p>

                <p className="text-[#5E5049] dark:text-[#B8A99E]">
                  <strong className="inline-flex items-center gap-1 text-[#A65529] dark:text-[#F0A479]">
                    <ShieldAlert className="h-3.5 w-3.5" /> Physiological Mechanism:
                  </strong>{' '}
                  {rule.physiological_mechanism}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
