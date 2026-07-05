import type { ReactNode } from "react";

interface Item {
  label: string;
  value: number;
}

interface Props {
  icon: ReactNode;
  title: string;
  items: Item[];
  emptyLabel: string;
}

export function RankedList({ icon, title, items, emptyLabel }: Props) {
  return (
    <div className="flex-1 min-w-[180px]">
      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="text-brand-600 dark:text-brand-400">{icon}</span>
        {title}
      </div>
      {items.length === 0 ? (
        <p className="mt-2 text-xs text-slate-400 dark:text-slate-600">{emptyLabel}</p>
      ) : (
        <ol className="mt-2 space-y-1.5">
          {items.map((item, i) => (
            <li key={item.label} className="flex items-center justify-between gap-3 text-xs">
              <span className="flex min-w-0 items-center gap-2 text-slate-600 dark:text-slate-300">
                <span className="text-slate-400 dark:text-slate-600">{i + 1}</span>
                <span className="truncate">{item.label}</span>
              </span>
              <span className="shrink-0 font-medium tabular-nums text-slate-700 dark:text-slate-200">
                {item.value.toLocaleString()}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
