import clsx from "clsx";
import type { PaginationMeta } from "../../types";

interface Props {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

function pageTokens(current: number, total: number): (number | "...")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, "...", total];
  if (current >= total - 2) return [1, "...", total - 2, total - 1, total];
  return [1, "...", current, "...", total];
}

export function NumberedPagination({ meta, onPageChange }: Props) {
  const { page, per_page, total_items, total_pages } = meta;
  const start = total_items === 0 ? 0 : (page - 1) * per_page + 1;
  const end = Math.min(total_items, page * per_page);

  return (
    <div className="flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
      <p>
        Showing {start}-{end} of {total_items}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-md p-1 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent dark:hover:bg-slate-800"
          aria-label="Previous page"
        >
          ‹
        </button>
        {pageTokens(page, total_pages).map((token, i) =>
          token === "..." ? (
            <span key={`ellipsis-${i}`} className="px-1.5">
              …
            </span>
          ) : (
            <button
              key={token}
              type="button"
              onClick={() => onPageChange(token)}
              className={clsx(
                "h-6 w-6 rounded-md font-medium",
                token === page
                  ? "bg-brand-600 text-white dark:bg-brand-400"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              )}
            >
              {token}
            </button>
          )
        )}
        <button
          type="button"
          disabled={page >= total_pages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-md p-1 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent dark:hover:bg-slate-800"
          aria-label="Next page"
        >
          ›
        </button>
      </div>
    </div>
  );
}
