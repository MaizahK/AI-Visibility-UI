import { Link } from "react-router-dom";
import type { BusinessProfile, RunStatus } from "../../types";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";

const runStatusTone: Record<RunStatus, "neutral" | "success" | "warning" | "danger"> = {
  running: "warning",
  completed: "success",
  partial: "warning",
  failed: "danger",
};

export function ProfileCard({ profile }: { profile: BusinessProfile }) {
  const stats = profile.stats;

  return (
    <Link to={`/profiles/${profile.profile_uuid}`}>
      <Card className="h-full p-5 transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-base font-semibold">{profile.name}</p>
            <p className="truncate text-sm text-slate-500 dark:text-slate-400">{profile.domain}</p>
          </div>
          {stats?.last_run_status && (
            <Badge tone={runStatusTone[stats.last_run_status]}>{stats.last_run_status}</Badge>
          )}
        </div>

        <p className="mt-3 inline-flex rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {profile.industry}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Queries discovered</p>
            <p className="text-lg font-semibold">{stats?.total_queries_discovered ?? "--"}</p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Avg opportunity</p>
            <p className="text-lg font-semibold">
              {stats?.avg_opportunity_score != null ? stats.avg_opportunity_score.toFixed(2) : "--"}
            </p>
          </div>
        </div>
      </Card>
    </Link>
  );
}
