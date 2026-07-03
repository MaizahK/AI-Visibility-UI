import clsx from "clsx";
import type { PipelineStage } from "../../hooks/usePipeline";
import { Button } from "../ui/Button";
import { Spinner } from "../ui/Spinner";

const STEPS: { key: PipelineStage; label: string }[] = [
  { key: "discovering", label: "Discovering queries" },
  { key: "scoring", label: "Scoring visibility" },
  { key: "recommending", label: "Generating recommendations" },
];

function stepState(stage: PipelineStage, stepKey: PipelineStage): "done" | "active" | "pending" {
  const order: PipelineStage[] = ["discovering", "scoring", "recommending", "done"];
  if (stage === "error") return "pending";
  const currentIndex = order.indexOf(stage);
  const stepIndex = order.indexOf(stepKey);
  if (currentIndex > stepIndex || stage === "done") return "done";
  if (currentIndex === stepIndex) return "active";
  return "pending";
}

interface Props {
  stage: PipelineStage;
  isRunning: boolean;
  error: string | null;
  onTrigger: () => void;
}

export function PipelineStatus({ stage, isRunning, error, onTrigger }: Props) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Pipeline</p>
        {stage === "idle" && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Run the 3-agent pipeline to discover queries, score visibility, and generate recommendations.
          </p>
        )}
        {isRunning && (
          <ol className="mt-2 flex flex-col gap-1.5 sm:flex-row sm:gap-4">
            {STEPS.map((step) => {
              const state = stepState(stage, step.key);
              return (
                <li
                  key={step.key}
                  className={clsx(
                    "flex items-center gap-1.5 text-xs font-medium",
                    state === "done" && "text-emerald-600 dark:text-emerald-400",
                    state === "active" && "text-brand-600 dark:text-brand-400",
                    state === "pending" && "text-slate-400 dark:text-slate-600"
                  )}
                >
                  {state === "active" ? <Spinner className="h-3 w-3" /> : state === "done" ? "✓" : "○"}
                  {step.label}
                </li>
              );
            })}
          </ol>
        )}
        {stage === "done" && (
          <p className="text-sm text-emerald-600 dark:text-emerald-400">Pipeline completed successfully.</p>
        )}
        {stage === "error" && error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      </div>

      <Button onClick={onTrigger} disabled={isRunning}>
        {isRunning && <Spinner className="h-4 w-4" />}
        {isRunning ? "Running..." : "Run Pipeline"}
      </Button>
    </div>
  );
}
