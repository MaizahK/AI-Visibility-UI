import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ShareOfVoiceEntry } from "../../types";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";
import { BarChartIcon } from "../ui/icons";

interface Props {
  data: ShareOfVoiceEntry[];
}

// Validated as a pair via the dataviz skill's palette validator (CVD separation,
// lightness band, contrast vs surface all pass) -- see tailwind.config.js.
const YOU_COLOR = "#6e56cf";
const YOU_COLOR_DARK = "#8676e8";
const COMPETITOR_COLOR = "#e0a458";
const COMPETITOR_COLOR_DARK = "#b87a3e";

export function ShareOfVoiceChart({ data }: Props) {
  const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  const youFill = isDark ? YOU_COLOR_DARK : YOU_COLOR;
  const competitorFill = isDark ? COMPETITOR_COLOR_DARK : COMPETITOR_COLOR;

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
          <BarChartIcon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          Share of Voice by Competitor
        </h3>
      </div>

      {data.length === 0 ? (
        <EmptyState title="No share-of-voice data yet" description="Run the pipeline to populate this chart." />
      ) : (
        <>
          <ResponsiveContainer width="100%" height={Math.max(160, data.length * 44)}>
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 32, bottom: 4, left: 4 }}>
              <CartesianGrid horizontal={false} strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(v) => `${v}`}
                tick={{ fontSize: 11 }}
                className="text-slate-400"
              />
              <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12 }} />
              <Tooltip
                cursor={{ fill: "rgba(148,163,184,0.1)" }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload as ShareOfVoiceEntry;
                  return (
                    <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-medium">{row.name}</p>
                      <p className="text-slate-500 dark:text-slate-400">{row.pct}% share of voice</p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="pct" barSize={20} radius={[0, 4, 4, 0]}>
                {data.map((row) => (
                  <Cell key={row.domain} fill={row.is_you ? youFill : competitorFill} />
                ))}
                <LabelList
                  dataKey="pct"
                  position="right"
                  formatter={(v: number) => `${v}%`}
                  className="fill-slate-600 text-xs dark:fill-slate-300"
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <div className="mt-2 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-600 dark:bg-brand-400" />
              Your Brand
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sand-300 dark:bg-sand-500" />
              Competitors
            </span>
          </div>
        </>
      )}
    </Card>
  );
}
