import { useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import type { BusinessProfile } from "../types";
import type { AIEngine } from "../components/ui/AIEngineSelect";
import { useQueries } from "../hooks/useQueries";
import { useInsights } from "../hooks/useInsights";
import { Card } from "../components/ui/Card";
import { SkeletonRows, Skeleton } from "../components/ui/Skeleton";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { Badge } from "../components/ui/Badge";
import { StatTile, formatCompactNumber } from "../components/ui/StatTile";
import { RankedList } from "../components/ui/RankedList";
import { SearchInput } from "../components/ui/SearchInput";
import { NumberedPagination } from "../components/ui/NumberedPagination";
import { RecentMentionsTable } from "../components/RecentMentionsTable/RecentMentionsTable";
import { ShareOfVoiceChart } from "../components/ShareOfVoiceChart/ShareOfVoiceChart";
import { MessageIcon, SearchIcon, EyeIcon, GlobeIcon, ListIcon, GaugeIcon } from "../components/ui/icons";

interface OutletContext {
  profile: BusinessProfile;
  refetchProfile: () => void;
  engine: AIEngine;
}

function AIVisibilityScoreCard({ profile }: { profile: BusinessProfile }) {
  const { data, loading } = useQueries(profile.profile_uuid, { page: 1, per_page: 4 });
  const { data: insights } = useInsights(profile.profile_uuid);
  const score = profile.stats?.avg_opportunity_score;
  const delta = insights?.avg_opportunity_score_delta_pct;

  return (
    <Card className="p-5">
      <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
        <GaugeIcon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
        AI Visibility Score
      </h3>

      <p className="text-xs text-slate-500 dark:text-slate-400">Overall visibility score</p>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-3xl font-semibold text-brand-600 dark:text-brand-400">
          {score != null ? Math.round(score * 100) : "--"}%
        </span>
        {delta != null && (
          <Badge tone={delta >= 0 ? "success" : "danger"}>
            {delta >= 0 ? "+" : ""}
            {delta}% vs previous run
          </Badge>
        )}
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-brand-100 dark:bg-brand-900/40">
        <div
          className="h-full rounded-full bg-brand-600 dark:bg-brand-400"
          style={{ width: `${score != null ? Math.round(score * 100) : 0}%` }}
        />
      </div>

      <div className="mt-4">
        {loading ? (
          <SkeletonRows rows={4} />
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 dark:text-slate-500">
              <tr>
                <th className="pb-2 font-medium">Query / Prompt</th>
                <th className="pb-2 font-medium">Score</th>
                <th className="pb-2 font-medium">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
              {data?.queries.map((q) => (
                <tr key={q.query_uuid}>
                  <td className="max-w-[160px] truncate py-2 text-slate-700 dark:text-slate-200">{q.query_text}</td>
                  <td className="py-2 tabular-nums text-slate-500 dark:text-slate-400">
                    {String(q.competitive_difficulty).padStart(2, "0")}
                  </td>
                  <td className="py-2 tabular-nums text-slate-500 dark:text-slate-400">
                    {q.estimated_search_volume.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Card>
  );
}

export function ProfileOverview() {
  const { profile, engine } = useOutletContext<OutletContext>();
  const { profileUuid } = useParams<{ profileUuid: string }>();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, loading, error, refetch } = useQueries(profileUuid, { search: search || undefined, page, per_page: 4 });
  const { data: insights, loading: insightsLoading, error: insightsError, refetch: refetchInsights } =
    useInsights(profileUuid);

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-6 p-5 lg:flex-row lg:items-start">
        <div className="flex flex-1 flex-wrap gap-6">
          <StatTile
            icon={<MessageIcon className="h-4 w-4" />}
            label="Total Mentions"
            value={insights ? formatCompactNumber(insights.total_mentions) : "--"}
          />
          <StatTile
            icon={<SearchIcon className="h-4 w-4" />}
            label="AI Search Volume"
            value={insights ? formatCompactNumber(insights.total_search_volume) : "--"}
          />
          <StatTile
            icon={<EyeIcon className="h-4 w-4" />}
            label="Total Impressions"
            value={insights ? formatCompactNumber(insights.total_visible_volume) : "--"}
          />
        </div>

        <div className="flex flex-1 flex-wrap gap-6 border-t border-slate-100 pt-4 dark:border-slate-800 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          {insightsLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : (
            <>
              <RankedList
                icon={<GlobeIcon className="h-4 w-4" />}
                title="Top Source Domains"
                emptyLabel="No third-party sources cited yet."
                items={
                  insights?.top_source_domains.map((d) => ({ label: d.domain, value: d.count })) ?? []
                }
              />
              <RankedList
                icon={<ListIcon className="h-4 w-4" />}
                title="Top Brand Entities"
                emptyLabel="No brand mentions yet."
                items={insights?.top_brand_entities.map((b) => ({ label: b.name, value: b.count })) ?? []}
              />
            </>
          )}
        </div>
      </Card>
      {insightsError && <ErrorBanner message={insightsError} onRetry={refetchInsights} />}

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <MessageIcon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            Recent Mentions
          </h3>
          <SearchInput
            placeholder="Search here..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>

        {error && <ErrorBanner message={error} onRetry={refetch} />}
        {loading && <SkeletonRows rows={4} />}
        {!loading && !error && data && (
          <div className="space-y-4">
            <RecentMentionsTable queries={data.queries} platform={engine} />
            <NumberedPagination meta={data.pagination} onPageChange={setPage} />
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AIVisibilityScoreCard profile={profile} />
        <ShareOfVoiceChart data={insights?.share_of_voice ?? []} />
      </div>
    </div>
  );
}
