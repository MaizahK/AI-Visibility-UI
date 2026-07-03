import { useState } from "react";
import type { DiscoveredQuery } from "../../types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Spinner } from "../ui/Spinner";
import { EmptyState } from "../ui/EmptyState";

interface Props {
  queries: DiscoveredQuery[];
  onRecheck: (queryUuid: string) => Promise<void>;
}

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

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
          <tr>
            <th className="px-4 py-3 font-medium">Query</th>
            <th className="px-4 py-3 font-medium">Volume</th>
            <th className="px-4 py-3 font-medium">Difficulty</th>
            <th className="px-4 py-3 font-medium">Opportunity</th>
            <th className="px-4 py-3 font-medium">Visibility</th>
            <th className="px-4 py-3 font-medium"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {queries.map((q) => (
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
