import { Select } from "./Select";

export const AI_ENGINES = ["ChatGPT 5.2", "Claude", "Perplexity", "Gemini"] as const;
export type AIEngine = (typeof AI_ENGINES)[number];

interface Props {
  value: AIEngine;
  onChange: (engine: AIEngine) => void;
}

/**
 * Presentational only: the pipeline simulates generic AI-assistant visibility
 * rather than checking each engine individually, so this selector doesn't
 * re-run the pipeline. It does drive the "Platform" column in Recent Mentions,
 * which is an honest use of the selection (it labels what's currently in view)
 * rather than implying we have real per-engine breakdown data.
 */
export function AIEngineSelect({ value, onChange }: Props) {
  return (
    <div className="text-right">
      <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">AI Engine</label>
      <Select value={value} onChange={(e) => onChange(e.target.value as AIEngine)}>
        {AI_ENGINES.map((engine) => (
          <option key={engine} value={engine}>
            {engine}
          </option>
        ))}
      </Select>
    </div>
  );
}
