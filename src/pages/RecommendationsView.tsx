import { useParams } from "react-router-dom";
import { useRecommendations } from "../hooks/useRecommendations";
import type { ContentRecommendation, Priority } from "../types";
import { RecommendationCard } from "../components/RecommendationCard/RecommendationCard";
import { SkeletonRows } from "../components/ui/Skeleton";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { EmptyState } from "../components/ui/EmptyState";

const PRIORITY_ORDER: Priority[] = ["high", "medium", "low"];
const PRIORITY_LABEL: Record<Priority, string> = { high: "High priority", medium: "Medium priority", low: "Low priority" };

function groupByPriority(recs: ContentRecommendation[]): Record<Priority, ContentRecommendation[]> {
  const groups: Record<Priority, ContentRecommendation[]> = { high: [], medium: [], low: [] };
  for (const rec of recs) {
    groups[rec.priority].push(rec);
  }
  return groups;
}

export function RecommendationsView() {
  const { profileUuid } = useParams<{ profileUuid: string }>();
  const { data: recommendations, loading, error, refetch } = useRecommendations(profileUuid);

  if (loading) return <SkeletonRows rows={6} />;
  if (error) return <ErrorBanner message={error} onRetry={refetch} />;
  if (!recommendations || recommendations.length === 0) {
    return (
      <EmptyState
        title="No recommendations yet"
        description="Run the pipeline from the profile header to generate content recommendations."
      />
    );
  }

  const groups = groupByPriority(recommendations);

  return (
    <div className="space-y-8">
      {PRIORITY_ORDER.filter((p) => groups[p].length > 0).map((priority) => (
        <section key={priority}>
          <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {PRIORITY_LABEL[priority]} ({groups[priority].length})
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {groups[priority].map((rec) => (
              <RecommendationCard key={rec.recommendation_uuid} recommendation={rec} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
