import { DataSourceBadge } from '@/components/DataSourceBadge';
import { TaxonomyExplorer } from '@/components/TaxonomyExplorer';
import { getBotanicalSpecies } from '@/lib/data-service';

export const metadata = {
  title: 'Botanical Matrix | Coffea & Camellia Atlas',
  description:
    'Compare Coffea arabica, Robusta, Liberica, Excelsa, and Camellia sinensis tea cultivars across altitude, temperature, dry-weight caffeine, and bioactive compounds.',
};

export default async function TaxonomyPage() {
  const { data: species, source } = await getBotanicalSpecies();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#C86D3B] uppercase">
            Module 01 · Taxonomy &amp; Phytochemistry
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#221A16] sm:text-4xl dark:text-[#FAF7F2]">
            Botanical Family, Species &amp; Caffeine Matrix
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E5049] dark:text-[#C9BCB2]">
            Compare coffee species of family <em>Rubiaceae</em> and tea cultivars of family <em>Theaceae</em> across ecological elevation bands, dry-weight vs. brewed caffeine, and key polyphenols.
          </p>
        </div>
        <DataSourceBadge source={source} />
      </div>

      <TaxonomyExplorer species={species} />
    </div>
  );
}
