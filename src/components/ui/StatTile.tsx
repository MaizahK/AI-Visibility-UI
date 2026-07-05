import type { ReactNode } from "react";

interface Props {
  icon: ReactNode;
  label: string;
  value: string;
}

/** Stat tile contract: icon + label (sentence case) + value (semibold, compact). */
export function StatTile({ icon, label, value }: Props) {
  return (
    <div className="flex-1 min-w-[140px]">
      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <span className="text-brand-600 dark:text-brand-400">{icon}</span>
        {label}
      </div>
      <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-50">{value}</p>
    </div>
  );
}

/** Auto-compact large numbers: 1284 -> "1.3K", 892400 -> "892.4K", 2800000 -> "2.8M". */
export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return String(value);
}
