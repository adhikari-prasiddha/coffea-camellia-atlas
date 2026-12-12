import Link from 'next/link';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C86D3B]/15 text-[#C86D3B]">
        <Compass className="h-7 w-7" />
      </span>
      <h1 className="mt-5 font-serif text-3xl font-semibold text-[#221A16] dark:text-[#FAF7F2]">
        Monograph Not Found
      </h1>
      <p className="mt-2 text-sm text-[#5E5049] dark:text-[#B8A99E]">
        This botanical route does not exist in the atlas. Return to the main taxonomy matrix or explore our terroir map.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-xl bg-[#C86D3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A65529]"
        >
          Botanical Matrix
        </Link>
        <Link
          href="/origins"
          className="rounded-xl border border-[#DFD5C5] px-5 py-2.5 text-sm font-semibold text-[#3A2D27] hover:border-[#C86D3B] dark:border-[#3A2D27] dark:text-[#E2D6CC]"
        >
          Terroir Atlas
        </Link>
      </div>
    </div>
  );
}
