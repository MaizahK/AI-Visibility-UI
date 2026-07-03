import { Link } from "react-router-dom";
import { useProfiles } from "../hooks/useProfiles";
import { ProfileCard } from "../components/ProfileCard/ProfileCard";
import { Skeleton } from "../components/ui/Skeleton";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";

export function Dashboard() {
  const { data: profiles, loading, error, refetch } = useProfiles();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Business Profiles</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track AI visibility across every registered profile.
          </p>
        </div>
        <Link to="/profiles/new">
          <Button>New Profile</Button>
        </Link>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      )}

      {!loading && !error && profiles && profiles.length === 0 && (
        <EmptyState
          title="No profiles yet"
          description="Register your first business profile to start discovering AI visibility opportunities."
          action={
            <Link to="/profiles/new">
              <Button>Create Profile</Button>
            </Link>
          }
        />
      )}

      {!loading && !error && profiles && profiles.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((profile) => (
            <ProfileCard key={profile.profile_uuid} profile={profile} />
          ))}
        </div>
      )}
    </div>
  );
}
