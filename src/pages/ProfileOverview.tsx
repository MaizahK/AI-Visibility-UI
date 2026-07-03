import { useOutletContext, useParams } from "react-router-dom";
import type { BusinessProfile } from "../types";
import { useQueries } from "../hooks/useQueries";
import { Card } from "../components/ui/Card";
import { SkeletonRows } from "../components/ui/Skeleton";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { OpportunityChart } from "../components/OpportunityChart/OpportunityChart";

interface OutletContext {
  profile: BusinessProfile;
  refetchProfile: () => void;
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </Card>
  );
}

export function ProfileOverview() {
  const { profile } = useOutletContext<OutletContext>();
  const { profileUuid } = useParams<{ profileUuid: string }>();
  const { data, loading, error, refetch } = useQueries(profileUuid, { page: 1, per_page: 50 });
  const stats = profile.stats;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Queries discovered" value={stats?.total_queries_discovered ?? 0} />
        <StatCard
          label="Avg opportunity"
          value={stats?.avg_opportunity_score != null ? stats.avg_opportunity_score.toFixed(2) : "--"}
        />
        <StatCard label="Recommendations" value={stats?.total_recommendations ?? 0} />
        <StatCard label="Pipeline runs" value={stats?.total_runs ?? 0} />
      </div>

      {profile.description && (
        <Card className="p-5">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            About
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-300">{profile.description}</p>
        </Card>
      )}

      {error && <ErrorBanner message={error} onRetry={refetch} />}
      {loading && <SkeletonRows rows={4} />}
      {!loading && !error && data && <OpportunityChart queries={data.queries} />}
    </div>
  );
}
