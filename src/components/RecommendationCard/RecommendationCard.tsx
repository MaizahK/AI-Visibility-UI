import type { ContentRecommendation, Priority } from "../../types";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";

const priorityTone: Record<Priority, "danger" | "warning" | "neutral"> = {
  high: "danger",
  medium: "warning",
  low: "neutral",
};

const contentTypeLabel: Record<string, string> = {
  blog_post: "Blog post",
  landing_page: "Landing page",
  faq: "FAQ",
  comparison_page: "Comparison page",
  case_study: "Case study",
};

export function RecommendationCard({ recommendation }: { recommendation: ContentRecommendation }) {
  return (
    <Card className="flex h-full flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-2">
        <Badge tone={priorityTone[recommendation.priority]}>{recommendation.priority} priority</Badge>
        <span className="text-xs font-medium text-slate-400">
          {contentTypeLabel[recommendation.content_type] ?? recommendation.content_type}
        </span>
      </div>

      <h4 className="text-sm font-semibold leading-snug text-slate-800 dark:text-slate-100">
        {recommendation.title}
      </h4>

      <p className="text-sm text-slate-500 dark:text-slate-400">{recommendation.rationale}</p>

      {recommendation.target_keywords.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {recommendation.target_keywords.map((kw) => (
            <span
              key={kw}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {kw}
            </span>
          ))}
        </div>
      )}
    </Card>
  );
}
