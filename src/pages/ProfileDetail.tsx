import { useState } from "react";
import { NavLink, Outlet, useParams } from "react-router-dom";
import clsx from "clsx";
import { useProfile } from "../hooks/useProfile";
import { usePipeline } from "../hooks/usePipeline";
import { PipelineStatus } from "../components/PipelineStatus/PipelineStatus";
import { Skeleton } from "../components/ui/Skeleton";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { AIEngineSelect, type AIEngine } from "../components/ui/AIEngineSelect";

const tabs = [
  { to: "", label: "Overview", end: true },
  { to: "queries", label: "Queries", end: false },
  { to: "recommendations", label: "Recommendations", end: false },
  { to: "runs", label: "Pipeline Runs", end: false },
];

export function ProfileDetail() {
  const { profileUuid } = useParams<{ profileUuid: string }>();
  const { data: profile, loading, error, refetch } = useProfile(profileUuid);
  const pipeline = usePipeline(profileUuid);
  const [engine, setEngine] = useState<AIEngine>("ChatGPT 5.2");

  const handleTrigger = async () => {
    await pipeline.trigger();
    refetch();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (error || !profile) {
    return <ErrorBanner message={error ?? "Profile not found."} onRetry={refetch} />;
  }

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50">AI Search Visibility</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track {profile.name}&apos;s presence in AI-generated answers &middot; {profile.domain} &middot;{" "}
            {profile.industry}
          </p>
          {profile.competitors.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {profile.competitors.map((c) => (
                <span key={c} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>

        <AIEngineSelect value={engine} onChange={setEngine} />
      </div>

      <div className="mb-6">
        <PipelineStatus
          stage={pipeline.stage}
          isRunning={pipeline.isRunning}
          error={pipeline.error}
          onTrigger={handleTrigger}
        />
      </div>

      <nav className="mb-6 flex gap-1 border-b border-slate-200 dark:border-slate-800">
        {tabs.map((tab) => (
          <NavLink
            key={tab.label}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              clsx(
                "border-b-2 px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "border-brand-600 text-brand-700 dark:text-brand-400"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
              )
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <Outlet context={{ profile, refetchProfile: refetch, engine }} />
    </div>
  );
}
