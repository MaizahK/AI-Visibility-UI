import type { DiscoveredQuery } from "../../types";
import { Badge } from "../ui/Badge";
import { EmptyState } from "../ui/EmptyState";

interface Props {
  queries: DiscoveredQuery[];
  platform: string;
}

const intentTone: Record<string, "info" | "neutral" | "warning" | "success"> = {
  comparison: "info",
  transactional: "success",
  informational: "neutral",
  navigational: "warning",
};

function truncate(text: string | null, max: number): string {
  if (!text) return "--";
  return text.length > max ? `${text.slice(0, max)}...` : text;
}

function formatLastChecked(iso: string): string {
  const date = new Date(iso);
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

export function RecentMentionsTable({ queries, platform }: Props) {
  if (queries.length === 0) {
    return <EmptyState title="No mentions found" description="Try a different search term, or run the pipeline first." />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] text-left text-xs">
        <thead className="text-slate-500 dark:text-slate-400">
          <tr className="border-b border-slate-100 dark:border-slate-800">
            <th className="py-2 pr-3 font-medium">Query / Prompt</th>
            <th className="px-3 py-2 font-medium">Platform</th>
            <th className="px-3 py-2 font-medium">Mentioned</th>
            <th className="px-3 py-2 font-medium">AI Search Vol</th>
            <th className="px-3 py-2 font-medium">Sources</th>
            <th className="px-3 py-2 font-medium">Snippet</th>
            <th className="px-3 py-2 font-medium">SOV</th>
            <th className="px-3 py-2 font-medium">Intent</th>
            <th className="px-3 py-2 font-medium">Last Checked</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
          {queries.map((q) => (
            <tr key={q.query_uuid}>
              <td className="max-w-[220px] truncate py-2.5 pr-3 font-medium text-slate-800 dark:text-slate-100">
                {q.query_text}
              </td>
              <td className="px-3 py-2.5 text-slate-500 dark:text-slate-400">{platform}</td>
              <td className="px-3 py-2.5">
                {q.domain_visible ? <Badge tone="success">Yes</Badge> : <Badge tone="warning">No</Badge>}
              </td>
              <td className="px-3 py-2.5 tabular-nums text-slate-600 dark:text-slate-300">
                {q.estimated_search_volume.toLocaleString()}
              </td>
              <td className="px-3 py-2.5 tabular-nums text-slate-600 dark:text-slate-300">
                {q.cited_domains.length}
              </td>
              <td className="max-w-[180px] truncate px-3 py-2.5 text-slate-500 dark:text-slate-400">
                {truncate(q.visibility_reasoning, 40)}
              </td>
              <td className="px-3 py-2.5 tabular-nums text-slate-600 dark:text-slate-300">{q.share_of_voice}%</td>
              <td className="px-3 py-2.5">
                <Badge tone={intentTone[q.intent_type] ?? "neutral"}>{q.intent_type}</Badge>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-slate-500 dark:text-slate-400">
                {formatLastChecked(q.updated_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
