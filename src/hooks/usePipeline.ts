import { useCallback, useRef, useState } from "react";
import { ApiError, api } from "../services/api";
import type { PipelineRunSummary } from "../types";

export type PipelineStage = "idle" | "discovering" | "scoring" | "recommending" | "done" | "error";

/**
 * The backend pipeline runs synchronously (by design -- see backend README), so
 * there is no server-side status to poll. To still give the user real-time
 * feedback on a request that can take several seconds, we advance through the
 * three agent stages on a timer while the single request is in flight, then
 * snap to the real result the moment the response arrives.
 */
const STAGE_TIMINGS_MS = { discovering: 0, scoring: 2500, recommending: 6000 };

export function usePipeline(profileUuid: string | undefined) {
  const [stage, setStage] = useState<PipelineStage>("idle");
  const [result, setResult] = useState<PipelineRunSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const trigger = useCallback(async () => {
    if (!profileUuid) return;
    clearTimers();
    setError(null);
    setResult(null);
    setStage("discovering");

    timers.current.push(setTimeout(() => setStage("scoring"), STAGE_TIMINGS_MS.scoring));
    timers.current.push(setTimeout(() => setStage("recommending"), STAGE_TIMINGS_MS.recommending));

    try {
      const summary = await api.runPipeline(profileUuid);
      clearTimers();
      setResult(summary);
      setStage(summary.status === "failed" ? "error" : "done");
      if (summary.status === "failed") {
        setError(summary.error_message ?? "Pipeline run failed.");
      }
    } catch (err) {
      clearTimers();
      setStage("error");
      setError(err instanceof ApiError ? err.message : "Pipeline run failed.");
    }
  }, [profileUuid]);

  const reset = useCallback(() => {
    clearTimers();
    setStage("idle");
    setResult(null);
    setError(null);
  }, []);

  const isRunning = stage === "discovering" || stage === "scoring" || stage === "recommending";

  return { stage, result, error, trigger, reset, isRunning };
}
