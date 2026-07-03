interface Props {
  values: number[];
  width?: number;
  height?: number;
}

/** Tiny inline trend line for a series of 0-1 scores (e.g. opportunity score across rechecks). */
export function Sparkline({ values, width = 64, height = 20 }: Props) {
  if (values.length < 2) {
    return <span className="text-xs text-slate-300 dark:text-slate-700">--</span>;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const step = width / (values.length - 1);

  const points = values
    .map((v, i) => `${(i * step).toFixed(1)},${(height - ((v - min) / range) * height).toFixed(1)}`)
    .join(" ");

  const trendUp = values[values.length - 1] >= values[0];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      role="img"
      aria-label="Opportunity score trend"
    >
      <polyline
        points={points}
        fill="none"
        strokeWidth={1.5}
        className={trendUp ? "stroke-emerald-500" : "stroke-red-500"}
      />
    </svg>
  );
}
