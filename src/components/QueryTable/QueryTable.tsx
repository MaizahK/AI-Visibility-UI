import { useMemo, useState } from "react";
import type { DiscoveredQuery } from "../../types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Spinner } from "../ui/Spinner";
import { EmptyState } from "../ui/EmptyState";
import { Sparkline } from "../ui/Sparkline";

interface Props {
  queries: DiscoveredQuery[];
  onRecheck: (queryUuid: string) => Promise<void>;
}

type SortKey = "estimated_search_volume" | "competitive_difficulty" | "opportunity_score";

const SORTABLE_COLUMNS: { key: SortKey; label: string }[] = [
  { key: "estimated_search_volume", label: "Volume" },
  { key: "competitive_difficulty", label: "Difficulty" },
  { key: "opportunity_score", label: "Opportunity" },
];

function OpportunityBar({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const color = score >= 0.7 ? "bg-red-500" : score >= 0.4 ? "bg-amber-500" : "bg-brand-500";
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-10 text-xs tabular-nums text-slate-500 dark:text-slate-400">{score.toFixed(2)}</span>
    </div>
  );
}

export function QueryTable({ queries, onRecheck }: Props) {
  const [recheckingUuid, setRecheckingUuid] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("opportunity_score");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const sortedQueries = useMemo(() => {
    const copy = [...queries];
    copy.sort((a, b) => (a[sortKey] - b[sortKey]) * (sortDir === "asc" ? 1 : -1));
    return copy;
  }, [queries, sortKey, sortDir]);

  if (queries.length === 0) {
    return <EmptyState title="No queries match these filters" description="Try lowering the minimum score or clearing the status filter." />;
  }

  const handleRecheck = async (uuid: string) => {
    setRecheckingUuid(uuid);
    try {
      await onRecheck(uuid);
    } finally {
      setRecheckingUuid(null);
    }
  };

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
          <tr>
            <th className="px-4 py-3 font-medium">Query</th>
            {SORTABLE_COLUMNS.map((col) => (
              <th key={col.key} className="px-4 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort(col.key)}
                  className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-slate-100"
                >
                  {col.label}
                  {sortKey === col.key && <span>{sortDir === "asc" ? "↑" : "↓"}</span>}
                </button>
              </th>
            ))}
            <th className="px-4 py-3 font-medium">Trend</th>
            <th className="px-4 py-3 font-medium">Visibility</th>
            <th className="px-4 py-3 font-medium"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {sortedQueries.map((q) => (
            <tr key={q.query_uuid} className="bg-white dark:bg-slate-900">
              <td className="max-w-xs px-4 py-3">
                <p className="truncate font-medium text-slate-800 dark:text-slate-100">{q.query_text}</p>
                <p className="text-xs text-slate-400">{q.intent_type}</p>
              </td>
              <td className="px-4 py-3 tabular-nums">{q.estimated_search_volume.toLocaleString()}</td>
              <td className="px-4 py-3 tabular-nums">{q.competitive_difficulty}</td>
              <td className="px-4 py-3">
                <OpportunityBar score={q.opportunity_score} />
              </td>
              <td className="px-4 py-3">
                <Sparkline values={q.score_history} />
              </td>
              <td className="px-4 py-3">
                {q.domain_visible ? (
                  <Badge tone="success">visible{q.visibility_position ? ` #${q.visibility_position}` : ""}</Badge>
                ) : (
                  <Badge tone="danger">not visible</Badge>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={recheckingUuid === q.query_uuid}
                  onClick={() => handleRecheck(q.query_uuid)}
                >
                  {recheckingUuid === q.query_uuid ? <Spinner className="h-3.5 w-3.5" /> : null}
                  Recheck
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
