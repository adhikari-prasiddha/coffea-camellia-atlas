import { SeedToCupStepper } from '@/components/SeedToCupStepper';
import { getCultivationStages } from '@/lib/data-service';

export const metadata = {
  title: 'Seed-to-Cup Agronomy | Coffea & Camellia',
  description:
    '6-stage coffee and tea lifecycle covering soil pH, nursery grafting, selective harvesting, Washed/Natural/Honey/Wet-Hulled processing, hermetic freight, and storage.',
};

export default async function SeedToCupPage() {
  const { data: stages } = await getCultivationStages();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[0.16em] text-[#C86D3B] uppercase">
          Module 03 · Agronomy &amp; Post-Harvest Science
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#221A16] sm:text-4xl dark:text-[#FAF7F2]">
          Seed-to-Cup Cultivation, Processing &amp; Storage
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5E5049] dark:text-[#C9BCB2]">
          Step through every agronomic and logistical checkpoint—from volcanic soil chemistry and cherry Brix harvesting to hermetic GrainPro ocean transit and degassing storage.
        </p>
      </div>

      <SeedToCupStepper stages={stages} />
    </div>
  );
}
