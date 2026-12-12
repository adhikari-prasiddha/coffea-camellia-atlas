import { DataSourceBadge } from '@/components/DataSourceBadge';
import { BrewScalerStudio } from '@/components/BrewScalerStudio';
import { getBrewAndCulinaryRecipes } from '@/lib/data-service';

export const metadata = {
  title: 'Brew & Culinary Ratio Scaler | Coffea & Camellia',
  description:
    'Scale 16 coffee and culinary recipes across servings or target volume and 4 species mixes with live caffeine and gram calculations.',
};

export default async function BrewAndRecipesPage() {
  const { data: recipes, source } = await getBrewAndCulinaryRecipes();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#C86D3B] uppercase">
            Module 04 · Consumption Forms &amp; Culinary Lab
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#221A16] sm:text-4xl dark:text-[#FAF7F2]">
            Precision Brew Ratio &amp; Culinary Scaler
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E5049] dark:text-[#C9BCB2]">
            Dial in exact dry coffee grams, water, steamed milk, culinary ganache or tiramisu weights, grind micron size, and estimated caffeine across 16 preparations and 4 species mixes.
          </p>
        </div>
        <DataSourceBadge source={source} />
      </div>

      <BrewScalerStudio recipes={recipes} />
    </div>
  );
}
