import { useParams } from "react-router-dom";
import { useRuns } from "../hooks/useRuns";
import type { RunStatus } from "../types";
import { Badge } from "../components/ui/Badge";
import { SkeletonRows } from "../components/ui/Skeleton";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { EmptyState } from "../components/ui/EmptyState";

const statusTone: Record<RunStatus, "neutral" | "success" | "warning" | "danger"> = {
  running: "warning",
  completed: "success",
  partial: "warning",
  failed: "danger",
};

function formatDuration(startedAt: string, completedAt: string | null): string {
  if (!completedAt) return "--";
  const ms = new Date(completedAt).getTime() - new Date(startedAt).getTime();
  return `${(ms / 1000).toFixed(1)}s`;
}

export function PipelineRunsView() {
  const { profileUuid } = useParams<{ profileUuid: string }>();
  const { data: runs, loading, error, refetch } = useRuns(profileUuid);

  if (loading) return <SkeletonRows rows={5} />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;
  if (!runs || runs.length === 0) {
    return <EmptyState title="No pipeline runs yet" description="Trigger a run from the profile header to see history here." />;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
          <tr>
            <th className="px-4 py-3 font-medium">Started</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Discovered</th>
            <th className="px-4 py-3 font-medium">Scored</th>
            <th className="px-4 py-3 font-medium">Recommendations</th>
            <th className="px-4 py-3 font-medium">Tokens used</th>
            <th className="px-4 py-3 font-medium">Duration</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {runs.map((run) => (
            <tr key={run.run_uuid} className="bg-white dark:bg-slate-900">
              <td className="px-4 py-3 tabular-nums">{new Date(run.started_at).toLocaleString()}</td>
              <td className="px-4 py-3">
                <Badge tone={statusTone[run.status]}>{run.status}</Badge>
                {run.error_message && (
                  <p className="mt-1 max-w-xs truncate text-xs text-red-500" title={run.error_message}>
                    {run.error_message}
                  </p>
                )}
              </td>
              <td className="px-4 py-3 tabular-nums">{run.queries_discovered}</td>
              <td className="px-4 py-3 tabular-nums">{run.queries_scored}</td>
              <td className="px-4 py-3 tabular-nums">{run.recommendations_generated}</td>
              <td className="px-4 py-3 tabular-nums">{run.tokens_used ?? "--"}</td>
              <td className="px-4 py-3 tabular-nums">{formatDuration(run.started_at, run.completed_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
