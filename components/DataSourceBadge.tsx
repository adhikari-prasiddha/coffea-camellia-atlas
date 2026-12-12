import { Database, Sparkles } from 'lucide-react';
import type { DataSourceMode } from '@/lib/data-service';

export function DataSourceBadge({ source }: { source: DataSourceMode }) {
  const isLive = source === 'supabase';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
        isLive
          ? 'border-[#3B6E52]/35 bg-[#3B6E52]/12 text-[#2E5941] dark:border-[#4F8C6A]/40 dark:bg-[#3B6E52]/20 dark:text-[#8FD1AA]'
          : 'border-[#C86D3B]/30 bg-[#C86D3B]/10 text-[#9A4E25] dark:border-[#C86D3B]/35 dark:bg-[#C86D3B]/15 dark:text-[#F0A479]'
      }`}
    >
      {isLive ? (
        <Database className="h-3.5 w-3.5" />
      ) : (
        <Sparkles className="h-3.5 w-3.5" />
      )}
      {isLive ? 'Live Supabase PostgreSQL' : 'Built-in Botanical Dataset'}
    </span>
  );
}
