import { DataSourceBadge } from '@/components/DataSourceBadge';
import { HealthCalculatorClient } from '@/components/HealthCalculatorClient';
import {
  getBrewAndCulinaryRecipes,
  getHealthConditionRules,
} from '@/lib/data-service';

export const metadata = {
  title: 'Health & Caffeine Safety Calculator | Coffea & Camellia',
  description:
    'Multi-condition clinical caffeine ceiling calculator with brew-method safety alerts, safe gram ratios, and 24-hour bloodstream decay charts.',
};

export default async function HealthCalculatorPage() {
  const [rulesResult, recipesResult] = await Promise.all([
    getHealthConditionRules(),
    getBrewAndCulinaryRecipes(),
  ]);

  const source =
    rulesResult.source === 'supabase' && recipesResult.source === 'supabase'
      ? 'supabase'
      : 'fallback';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#3B6E52] uppercase dark:text-[#8FD1AA]">
            Module 05 · Clinical Pharmacokinetics &amp; Safety
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#221A16] sm:text-4xl dark:text-[#FAF7F2]">
            Personalized Health-Aware Caffeine Calculator
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E5049] dark:text-[#C9BCB2]">
            Compute weight-adjusted and condition-constrained daily caffeine ceilings, inspect brew-specific diterpene/oxalate/acid alerts, and visualize 24-hour bloodstream clearance up to bedtime.
          </p>
        </div>
        <DataSourceBadge source={source} />
      </div>

      <HealthCalculatorClient
        rules={rulesResult.data}
        recipes={recipesResult.data}
      />
    </div>
  );
}
