import { DataSourceBadge } from '@/components/DataSourceBadge';
import { OriginsExplorer } from '@/components/OriginsExplorer';
import { getOriginsTerroir } from '@/lib/data-service';

export const metadata = {
  title: 'Global Terroir Atlas | Coffea & Camellia',
  description:
    'Interactive Leaflet + OpenStreetMap atlas of 12 specialty coffee and tea origins with altitude filters, sensory radar charts, and climate health profiles.',
};

export default async function OriginsPage() {
  const { data: origins, source } = await getOriginsTerroir();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#3B6E52] uppercase dark:text-[#8FD1AA]">
            Module 02 · Global Geography &amp; Terroir
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#221A16] sm:text-4xl dark:text-[#FAF7F2]">
            Interactive Coffee &amp; Tea Belt Atlas
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E5049] dark:text-[#C9BCB2]">
            Explore 12 foundational terroirs from Ethiopian highlands to Himalayan Gulmi and Uji, Kyoto. Filter by elevation, temperature, or flavor notes, and inspect each region&apos;s sensory radar and climate-driven health properties.
          </p>
        </div>
        <DataSourceBadge source={source} />
      </div>

      <OriginsExplorer origins={origins} />
    </div>
  );
}
