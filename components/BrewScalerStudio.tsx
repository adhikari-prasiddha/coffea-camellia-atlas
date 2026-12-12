'use client';

import { useMemo, useState } from 'react';
import {
  Candy,
  Clock,
  Coffee,
  Droplets,
  Flame,
  FlaskConical,
  Milk,
  Scale,
  Sparkles,
  Thermometer,
} from 'lucide-react';
import { SPECIES_MIX_CONFIG } from '@/lib/caffeine-engine';
import type {
  BrewAndCulinaryRecipe,
  BrewCategory,
  SpeciesMixOption,
} from '@/types/database';

type CategoryTabId =
  | 'all'
  | 'raw_extract'
  | 'shot'
  | 'milk_drink'
  | 'filter_cold'
  | 'chocolate_dessert';

const CATEGORY_TABS: {
  id: CategoryTabId;
  label: string;
  matches: BrewCategory[];
}[] = [
  {
    id: 'all',
    label: 'All Preparations',
    matches: ['raw_extract', 'shot', 'milk_drink', 'filter', 'cold_brew', 'chocolate', 'dessert'],
  },
  { id: 'raw_extract', label: 'Raw & Extracts', matches: ['raw_extract'] },
  { id: 'shot', label: 'Espresso Shots', matches: ['shot'] },
  { id: 'milk_drink', label: 'Milk Drinks', matches: ['milk_drink'] },
  { id: 'filter_cold', label: 'Filter & Cold Brew', matches: ['filter', 'cold_brew'] },
  { id: 'chocolate_dessert', label: 'Chocolates & Desserts', matches: ['chocolate', 'dessert'] },
];

function formatDuration(seconds: number): string {
  if (seconds >= 3600) {
    const hrs = (seconds / 3600).toFixed(0);
    return `${hrs} hr steep`;
  }
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60);
    const rem = seconds % 60;
    return rem > 0 ? `${mins}m ${rem}s` : `${mins} min`;
  }
  return `${seconds} sec`;
}

export function BrewScalerStudio({
  recipes,
}: {
  recipes: BrewAndCulinaryRecipe[];
}) {
  const [activeTab, setActiveTab] = useState<CategoryTabId>('all');
  const [selectedId, setSelectedId] = useState<string>(
    recipes[1]?.id ?? recipes[0]?.id ?? '',
  );
  const [scaleMode, setScaleMode] = useState<'servings' | 'volume'>('servings');
  const [servings, setServings] = useState<number>(1);
  const [targetVolumeMl, setTargetVolumeMl] = useState<number>(250);
  const [speciesMix, setSpeciesMix] = useState<SpeciesMixOption>('100_arabica');

  const visibleRecipes = useMemo(() => {
    const tab = CATEGORY_TABS.find((t) => t.id === activeTab) ?? CATEGORY_TABS[0];
    return recipes.filter((r) => tab.matches.includes(r.category));
  }, [recipes, activeTab]);

  const activeRecipe = useMemo(() => {
    return (
      recipes.find((r) => r.id === selectedId) ??
      visibleRecipes[0] ??
      recipes[0]
    );
  }, [recipes, visibleRecipes, selectedId]);

  const handleSelectRecipe = (recipe: BrewAndCulinaryRecipe) => {
    setSelectedId(recipe.id);
    const baseLiquid = Math.max(20, recipe.base_water_ml + recipe.base_milk_ml);
    setTargetVolumeMl(Math.round(baseLiquid));
  };

  const handleTabChange = (tabId: CategoryTabId) => {
    setActiveTab(tabId);
    const tab = CATEGORY_TABS.find((t) => t.id === tabId);
    if (tab && activeRecipe && !tab.matches.includes(activeRecipe.category)) {
      const firstMatch = recipes.find((r) => tab.matches.includes(r.category));
      if (firstMatch) {
        handleSelectRecipe(firstMatch);
      }
    }
  };

  const scaled = useMemo(() => {
    if (!activeRecipe) {
      return null;
    }

    const baseTotalLiquid = Math.max(
      1,
      activeRecipe.base_water_ml + activeRecipe.base_milk_ml,
    );
    const safeServings = Math.max(0.5, Math.min(24, Number.isFinite(servings) ? servings : 1));
    const safeTargetVol = Math.max(15, Math.min(5000, Number.isFinite(targetVolumeMl) ? targetVolumeMl : baseTotalLiquid));

    const factor =
      scaleMode === 'servings' ? safeServings : safeTargetVol / baseTotalLiquid;

    const coffeeG = Number((activeRecipe.base_coffee_g * factor).toFixed(1));
    const waterMl = Math.round(activeRecipe.base_water_ml * factor);
    const milkMl = Math.round(activeRecipe.base_milk_ml * factor);
    const mixConfig = SPECIES_MIX_CONFIG[speciesMix];
    const totalCaffeineMg = Math.round(
      activeRecipe.est_caffeine_mg * factor * mixConfig.caffeineMultiplier,
    );

    const extraIngredients = activeRecipe.extra_ingredients.map((ing) => ({
      ...ing,
      scaledAmount: Number((ing.amount * factor).toFixed(1)),
    }));

    return {
      factor,
      coffeeG,
      waterMl,
      milkMl,
      totalCaffeineMg,
      extraIngredients,
      mixConfig,
    };
  }, [activeRecipe, scaleMode, servings, targetVolumeMl, speciesMix]);

  if (!activeRecipe || !scaled) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Category Tabs */}
      <div
        className="flex flex-wrap gap-2 rounded-2xl border border-[#E5DDD0] bg-white/80 p-3 shadow-sm dark:border-[#3A2D27] dark:bg-[#261D19]/90"
        role="tablist"
        aria-label="Brew and culinary categories"
      >
        {CATEGORY_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition-colors sm:text-sm ${
                isActive
                  ? 'bg-[#C86D3B] text-white'
                  : 'bg-[#F2ECE1] text-[#5E5049] hover:bg-[#E5DDD0] dark:bg-[#1C1512] dark:text-[#C9BCB2] dark:hover:bg-[#322621]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace: Recipe Selector + Dynamic Scaler */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Recipe Selector */}
        <div className="space-y-2.5 lg:col-span-4">
          <p className="text-xs font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]">
            Select Preparation ({visibleRecipes.length})
          </p>
          <div className="grid max-h-[640px] gap-2 overflow-y-auto pr-1">
            {visibleRecipes.map((recipe) => {
              const isSelected = recipe.id === activeRecipe.id;
              return (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => handleSelectRecipe(recipe)}
                  className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-[#C86D3B] bg-[#C86D3B]/12 shadow-sm dark:border-[#C86D3B] dark:bg-[#C86D3B]/18'
                      : 'border-[#E5DDD0] bg-white hover:border-[#C86D3B]/45 dark:border-[#3A2D27] dark:bg-[#261D19]'
                  }`}
                >
                  <div>
                    <h3 className="font-serif text-base font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                      {recipe.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#5E5049] dark:text-[#B8A99E]">
                      {recipe.consumption_form}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-[#F2ECE1] px-2 py-1 font-mono text-xs font-semibold text-[#3A2D27] dark:bg-[#1C1512] dark:text-[#E2D6CC]">
                    1:{recipe.coffee_to_water_ratio}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Live Scaler Panel */}
        <section className="rounded-3xl border border-[#E5DDD0] bg-white p-6 shadow-sm lg:col-span-8 dark:border-[#3A2D27] dark:bg-[#261D19]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE7DA] pb-5 dark:border-[#3A2D27]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B6E52]/12 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-[#2E5941] uppercase dark:bg-[#3B6E52]/25 dark:text-[#8FD1AA]">
                <Scale className="h-3 w-3" />
                Ratio 1 : {activeRecipe.coffee_to_water_ratio}
              </span>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#221A16] sm:text-3xl dark:text-[#FAF7F2]">
                {activeRecipe.title}
              </h2>
              <p className="mt-1 text-sm text-[#5E5049] dark:text-[#C9BCB2]">
                {activeRecipe.consumption_form}
              </p>
            </div>

            <div className="rounded-2xl border border-[#C86D3B]/30 bg-[#C86D3B]/10 px-4 py-2.5 text-right dark:bg-[#C86D3B]/15">
              <span className="block text-[11px] font-semibold tracking-wider text-[#9A4E25] uppercase dark:text-[#F0A479]">
                Estimated Total Caffeine
              </span>
              <span className="font-mono text-2xl font-bold text-[#221A16] dark:text-[#FAF7F2]">
                {scaled.totalCaffeineMg} mg
              </span>
            </div>
          </div>

          {/* Interactive Controls */}
          <div className="mt-6 grid gap-5 rounded-2xl border border-[#EFE7DA] bg-[#FAF7F2] p-4 sm:grid-cols-2 dark:border-[#3A2D27] dark:bg-[#1C1512]">
            {/* Scale Mode + Value */}
            <div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScaleMode('servings')}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    scaleMode === 'servings'
                      ? 'bg-[#221A16] text-white dark:bg-[#C86D3B]'
                      : 'bg-white text-[#5E5049] dark:bg-[#261D19] dark:text-[#C9BCB2]'
                  }`}
                >
                  By Servings
                </button>
                <button
                  type="button"
                  onClick={() => setScaleMode('volume')}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    scaleMode === 'volume'
                      ? 'bg-[#221A16] text-white dark:bg-[#C86D3B]'
                      : 'bg-white text-[#5E5049] dark:bg-[#261D19] dark:text-[#C9BCB2]'
                  }`}
                >
                  By Target Volume (ml)
                </button>
              </div>

              {scaleMode === 'servings' ? (
                <div className="mt-3">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="servings-input" className="font-semibold">
                      Number of Servings
                    </label>
                    <span className="font-mono font-bold text-[#C86D3B]">
                      {servings}×
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <input
                      id="servings-input"
                      type="range"
                      min={0.5}
                      max={12}
                      step={0.5}
                      value={servings}
                      onChange={(e) => setServings(Number(e.target.value))}
                      className="w-full accent-[#C86D3B]"
                    />
                    <input
                      type="number"
                      aria-label="Servings numeric value"
                      min={0.5}
                      max={24}
                      step={0.5}
                      value={servings}
                      onChange={(e) => setServings(Number(e.target.value) || 1)}
                      className="w-20 rounded-lg border border-[#DFD5C5] bg-white px-2.5 py-1.5 font-mono text-sm font-semibold dark:border-[#3A2D27] dark:bg-[#261D19]"
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-3">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="volume-input" className="font-semibold">
                      Target Drink / Extraction Volume
                    </label>
                    <span className="font-mono font-bold text-[#3B6E52] dark:text-[#8FD1AA]">
                      {targetVolumeMl} ml
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <input
                      id="volume-input"
                      type="range"
                      min={20}
                      max={1500}
                      step={10}
                      value={targetVolumeMl}
                      onChange={(e) => setTargetVolumeMl(Number(e.target.value))}
                      className="w-full accent-[#3B6E52]"
                    />
                    <input
                      type="number"
                      aria-label="Target volume in ml"
                      min={15}
                      max={5000}
                      step={5}
                      value={targetVolumeMl}
                      onChange={(e) => setTargetVolumeMl(Number(e.target.value) || 100)}
                      className="w-24 rounded-lg border border-[#DFD5C5] bg-white px-2.5 py-1.5 font-mono text-sm font-semibold dark:border-[#3A2D27] dark:bg-[#261D19]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Bean Species Mix */}
            <div>
              <label
                htmlFor="species-mix-select"
                className="block text-xs font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]"
              >
                Bean Species Mix
              </label>
              <select
                id="species-mix-select"
                value={speciesMix}
                onChange={(e) => setSpeciesMix(e.target.value as SpeciesMixOption)}
                className="mt-2 w-full rounded-xl border border-[#DFD5C5] bg-white px-3.5 py-2.5 text-sm font-medium text-[#221A16] focus:border-[#C86D3B] focus:outline-none dark:border-[#3A2D27] dark:bg-[#261D19] dark:text-[#FAF7F2]"
              >
                {(Object.keys(SPECIES_MIX_CONFIG) as SpeciesMixOption[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {SPECIES_MIX_CONFIG[key].label}
                    </option>
                  ),
                )}
              </select>
              <p className="mt-2 text-xs text-[#5E5049] dark:text-[#B8A99E]">
                {scaled.mixConfig.description}
              </p>
            </div>
          </div>

          {/* Scaled Quantities Readout */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#C86D3B]/35 bg-[#C86D3B]/8 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9A4E25] dark:text-[#F0A479]">
                <Coffee className="h-4 w-4" />
                Dry Coffee Dose
              </div>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[#221A16] dark:text-[#FAF7F2]">
                {scaled.coffeeG} g
              </p>
            </div>

            <div className="rounded-2xl border border-[#3B6E52]/35 bg-[#3B6E52]/8 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2E5941] dark:text-[#8FD1AA]">
                <Droplets className="h-4 w-4" />
                Brew / Yield Water
              </div>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[#221A16] dark:text-[#FAF7F2]">
                {scaled.waterMl} ml
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2] p-4 dark:border-[#3A2D27] dark:bg-[#1C1512]">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E5049] dark:text-[#C9BCB2]">
                <Milk className="h-4 w-4 text-[#C86D3B]" />
                Milk / Cream
              </div>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[#221A16] dark:text-[#FAF7F2]">
                {scaled.milkMl} ml
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2] p-4 dark:border-[#3A2D27] dark:bg-[#1C1512]">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E5049] dark:text-[#C9BCB2]">
                <Thermometer className="h-4 w-4 text-[#C86D3B]" />
                Brew Temp &amp; Time
              </div>
              <p className="mt-1.5 font-mono text-lg font-bold text-[#221A16] dark:text-[#FAF7F2]">
                {activeRecipe.water_temp_c}°C · {formatDuration(activeRecipe.brew_time_seconds)}
              </p>
            </div>
          </div>

          {/* Grind Size + Extra Culinary Ingredients */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#EFE7DA] bg-[#FAF7F2] p-4 dark:border-[#3A2D27] dark:bg-[#1C1512]">
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]">
                <FlaskConical className="h-3.5 w-3.5 text-[#C86D3B]" />
                Target Grind Profile
              </p>
              <p className="mt-1.5 font-mono text-sm font-semibold text-[#221A16] dark:text-[#FAF7F2]">
                {activeRecipe.grind_size}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5E5049] dark:text-[#B8A99E]">
                <Clock className="h-3.5 w-3.5" />
                Scale factor: {scaled.factor.toFixed(2)}× base recipe
              </p>
            </div>

            <div className="rounded-2xl border border-[#EFE7DA] bg-[#FAF7F2] p-4 dark:border-[#3A2D27] dark:bg-[#1C1512]">
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#7A6A60] uppercase dark:text-[#A89A90]">
                <Candy className="h-3.5 w-3.5 text-[#3B6E52]" />
                Scaled Culinary Ingredients
              </p>
              {scaled.extraIngredients.length === 0 ? (
                <p className="mt-1.5 text-xs text-[#5E5049] dark:text-[#B8A99E]">
                  Pure coffee &amp; filtered water extraction (no auxiliary ingredients).
                </p>
              ) : (
                <ul className="mt-2 space-y-1 text-xs">
                  {scaled.extraIngredients.map((ing) => (
                    <li
                      key={ing.name}
                      className="flex items-center justify-between border-b border-[#E5DDD0]/60 pb-1 last:border-none dark:border-[#3A2D27]"
                    >
                      <span className="text-[#3A2D27] dark:text-[#D5C9BF]">
                        {ing.name}
                      </span>
                      <span className="font-mono font-bold text-[#C86D3B]">
                        {ing.scaledAmount} {ing.unit}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Step-by-step Instructions */}
          <div className="mt-6 rounded-2xl border border-[#EFE7DA] bg-[#FAF7F2] p-5 dark:border-[#3A2D27] dark:bg-[#1C1512]">
            <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-[#221A16] dark:text-[#FAF7F2]">
              <Flame className="h-4 w-4 text-[#C86D3B]" />
              Precision Preparation Method
            </h3>
            <ol className="mt-3 space-y-2.5">
              {activeRecipe.instructions.map((step, idx) => (
                <li
                  key={step}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#3A2D27] dark:text-[#D5C9BF]"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C86D3B]/15 font-mono text-[11px] font-bold text-[#A65529] dark:text-[#F0A479]">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-[#7A6A60] dark:text-[#A89A90]">
              <Sparkles className="h-3.5 w-3.5 text-[#3B6E52]" />
              Tip: Weigh output on a 0.1g barista scale rather than relying on volumetric cups for repeatable extraction.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
