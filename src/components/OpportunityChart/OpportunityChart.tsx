import {
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import type { DiscoveredQuery } from "../../types";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";

interface Props {
  queries: DiscoveredQuery[];
}

function colorForScore(score: number): string {
  if (score >= 0.7) return "#dc2626"; // red -- highest opportunity
  if (score >= 0.4) return "#f59e0b"; // amber
  return "#3b64f5"; // brand blue -- lower opportunity
}

export function OpportunityChart({ queries }: Props) {
  if (queries.length === 0) {
    return (
      <Card className="p-6">
        <EmptyState title="No queries yet" description="Run the pipeline to populate this chart." />
      </Card>
    );
  }

  const points = queries.map((q) => ({
    volume: q.estimated_search_volume,
    difficulty: q.competitive_difficulty,
    score: q.opportunity_score,
    queryText: q.query_text,
    fill: colorForScore(q.opportunity_score),
  }));

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Search volume vs. competitive difficulty
        </h3>
        <p className="text-xs text-slate-400">bubble color = opportunity score</p>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
          <XAxis
            type="number"
            dataKey="difficulty"
            name="Difficulty"
            domain={[0, 100]}
            tick={{ fontSize: 12 }}
            label={{ value: "Competitive difficulty", position: "insideBottom", offset: -5, fontSize: 12 }}
          />
          <YAxis
            type="number"
            dataKey="volume"
            name="Search volume"
            tick={{ fontSize: 12 }}
            label={{ value: "Search volume", angle: -90, position: "insideLeft", fontSize: 12 }}
          />
          <ZAxis type="number" dataKey="score" range={[60, 300]} name="Opportunity score" />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as (typeof points)[number];
              return (
                <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <p className="mb-1 max-w-[220px] font-medium">{p.queryText}</p>
                  <p>Volume: {p.volume.toLocaleString()}</p>
                  <p>Difficulty: {p.difficulty}</p>
                  <p>Opportunity: {p.score.toFixed(2)}</p>
                </div>
              );
            }}
          />
          <Scatter data={points} fillOpacity={0.75}>
            {points.map((p, i) => (
              <Cell key={i} fill={p.fill} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </Card>
  );
}
