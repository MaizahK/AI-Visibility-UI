import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQueries } from "../hooks/useQueries";
import type { VisibilityStatus } from "../types";
import { QueryTable } from "../components/QueryTable/QueryTable";
import { OpportunityChart } from "../components/OpportunityChart/OpportunityChart";
import { Pagination } from "../components/ui/Pagination";
import { Select } from "../components/ui/Select";
import { Slider } from "../components/ui/Slider";
import { SkeletonRows } from "../components/ui/Skeleton";
import { ErrorBanner } from "../components/ui/ErrorBanner";

export function QueriesView() {
  const { profileUuid } = useParams<{ profileUuid: string }>();
  const [minScore, setMinScore] = useState(0);
  const [status, setStatus] = useState<VisibilityStatus | "">("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);

  const { data, loading, error, refetch, recheck } = useQueries(profileUuid, {
    min_score: minScore || undefined,
    status: status || undefined,
    page,
    per_page: perPage,
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
            Minimum opportunity score: {minScore.toFixed(2)}
          </label>
          <Slider
            min={0}
            max={1}
            step={0.05}
            value={minScore}
            onChange={(e) => {
              setPage(1);
              setMinScore(Number(e.target.value));
            }}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Visibility status</label>
          <Select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value as VisibilityStatus | "");
            }}
          >
            <option value="">All</option>
            <option value="visible">Visible</option>
            <option value="not_visible">Not visible</option>
            <option value="unknown">Unknown</option>
          </Select>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}
      {loading && <SkeletonRows rows={8} />}

      {!loading && !error && data && (
        <>
          <OpportunityChart queries={data.queries} />
          <QueryTable queries={data.queries} onRecheck={recheck} />
          <Pagination
            meta={data.pagination}
            onPageChange={setPage}
            onPerPageChange={(size) => {
              setPage(1);
              setPerPage(size);
            }}
          />
        </>
      )}
    </div>
  );
}
