# AI Visibility Dashboard (Frontend)

A React + TypeScript dashboard for the [AI Visibility Intelligence API](../ai-visibility-api),
built with Vite, Tailwind CSS, and Recharts.

## Setup (< 5 minutes)

```bash
cd ai-visibility-ui
npm install
cp .env.example .env   # points at http://localhost:5000 by default
npm run dev            # serves on http://localhost:5173
```

Make sure the backend (`ai-visibility-api`) is running on the URL configured in `.env` --
CORS is already enabled there for local development.

```bash
npm run build     # type-checks (tsc -b) then produces a production build in dist/
npm run preview   # serve the production build locally
npm run test      # Vitest + React Testing Library unit tests
```

## Framework choice: React + TypeScript

React with functional components and hooks, per the assessment's options. TypeScript
throughout (`strict: true`), including full request/response types mirrored from the
backend's models (`src/types/index.ts`).

**Styling:** Tailwind CSS with a small set of hand-built, reusable primitives
(`src/components/ui/`: `Button`, `Card`, `Badge`, `Select`, `Slider`, `Pagination`,
`Skeleton`, `EmptyState`, `ErrorBanner`) rather than pulling in a full component library --
the surface area needed here (buttons, cards, a table, a form) is small enough that a
shadcn/ui-style "own the code" approach keeps the bundle light and the components easy to
read end-to-end.

**Charting:** Recharts, for the volume-vs-difficulty opportunity scatter chart on the
profile overview tab (bubble color encodes opportunity score).

## Environment variable convention

The assessment's example env files use `REACT_APP_` (Create React App) / `NG_APP_`
(Angular) prefixes. This project uses **Vite**, whose convention is `VITE_` -- Vite only
exposes env vars to client code when they're prefixed this way, so `REACT_APP_API_BASE_URL`
would silently not work here. See `.env.example`:

```bash
VITE_API_BASE_URL=http://localhost:5000
```

## Architecture

```
src/
  services/api.ts        single fetch wrapper for every backend call; throws a typed
                          ApiError (message/code/status/details) parsed from the
                          backend's {"error": {...}} response shape -- no raw
                          fetch/axios calls happen inside any component or page
  hooks/
    useAsync.ts            generic data-fetching hook (loading/error/data/refetch)
    useProfiles.ts          list all profiles (Dashboard)
    useProfile.ts           single profile + stats
    useQueries.ts           filtered/paginated queries + recheck action
    useRecommendations.ts   recommendations list
    useRuns.ts              pipeline run history
    usePipeline.ts          triggers a run and drives the 3-stage progress UI (see below)
    useDarkMode.ts          persisted dark-mode toggle
  components/
    ui/                    generic primitives (Button, Card, Badge, Select, Slider,
                           Pagination, Skeleton, EmptyState, ErrorBanner, Spinner)
    layout/AppShell.tsx     sidebar nav + header + dark-mode toggle
    ProfileCard/            dashboard summary card
    QueryTable/             filterable query table w/ opportunity bar + recheck button
    OpportunityChart/       volume-vs-difficulty scatter chart
    RecommendationCard/     single recommendation card
    PipelineStatus/         3-stage run progress + trigger button
  pages/
    Dashboard.tsx            list of all profiles
    CreateProfile.tsx        registration form
    ProfileDetail.tsx        profile header + Run Pipeline button + tab nav (layout route)
    ProfileOverview.tsx       stats + chart (index tab)
    QueriesView.tsx           filter/sort controls + table + pagination
    RecommendationsView.tsx   recommendations grouped by priority
    PipelineRunsView.tsx      run history table
  types/index.ts            TypeScript interfaces mirroring the backend's JSON responses
```

`ProfileDetail` is a React Router layout route (`/profiles/:profileUuid`) with four nested
routes (`""`, `queries`, `recommendations`, `runs`) rendered through `<Outlet>` -- this gives
the four required sub-views their own URLs (deep-linkable, back-button-friendly) while
sharing the profile header and the pipeline trigger, matching the "tabs or sections" guidance
in the brief.

## Pipeline trigger & real-time status feedback

The backend pipeline is intentionally synchronous (see backend README) -- a single
`POST /run` call blocks until all three agents finish, typically a few seconds in mock mode
and up to ~30s with real LLM calls. There is no server-side run status to poll.

To still satisfy "real-time status feedback" on a request that can take a while,
`usePipeline` (`src/hooks/usePipeline.ts`) advances a local 3-stage indicator (Discovering ->
Scoring -> Recommending) on a timer while the single request is in flight, then snaps to the
real result the instant the response arrives -- succeeding to "done" or failing to "error"
based on the actual API response, never faked. This is a deliberate tradeoff, documented here
rather than hidden: true per-agent progress would require the backend to expose run status
(e.g. via Celery + a polling endpoint), which is explicitly optional/bonus scope for Task 1.

## API integration

Every backend call goes through `src/services/api.ts` (`api.listProfiles`, `api.createProfile`,
`api.getProfile`, `api.runPipeline`, `api.listQueries`, `api.listRecommendations`,
`api.listRuns`, `api.recheckQuery`) -- pages and components never call `fetch` directly.
Errors are normalized into a typed `ApiError` and rendered via `ErrorBanner` with a retry
action wired to each hook's `refetch`.

**Note:** `GET /api/v1/profiles` (list all profiles) is used by the Dashboard but isn't in
the assessment's prescribed backend endpoint list -- it was added to the backend as a
necessary extension (documented in the backend README) since Task 2 explicitly requires a
dashboard listing all profiles and the spec provided no other way to fetch that.

## UI/UX requirements checklist

- **Responsive**: flex/grid layout tested at 1280px+ and 768px+; sidebar collapses on
  small viewports (`md:` breakpoint).
- **Loading states**: every async view shows `Skeleton`/`SkeletonRows` while loading.
- **Error states**: every async view shows `ErrorBanner` with a retry button on failure.
- **Data visualisation**: opportunity-score-colored volume-vs-difficulty scatter chart
  (`OpportunityChart`) on the profile overview tab.
- **Pipeline trigger with status feedback**: `PipelineStatus` + `usePipeline` (see above).
- **Filter/sort controls**: min-score slider + visibility-status dropdown on the Queries
  view filter server-side; the Volume/Difficulty/Opportunity column headers are also
  clickable to re-sort the currently loaded page client-side (results arrive
  score-sorted-descending from the API by default).
- **Navigation**: sidebar (Dashboard / Create Profile) + tab nav within a profile.
- **Bonus implemented**: dark mode (persisted, system-preference default), pagination
  component with page-size control, an opportunity-score sparkline inline in each query row
  (`Sparkline`, fed by the backend's new `score_history` field -- shows "--" until a query
  has been rechecked at least once, since a single point has no trend to draw), and
  component unit tests (Vitest + React Testing Library -- `QueryTable`'s empty/render/sort/
  recheck/sparkline behavior, `RecommendationCard`'s content rendering, `PipelineStatus`'s
  stage transitions and trigger action).

## AI tools used

Built with Claude Code (Anthropic's CLI agent) for scaffolding, component implementation,
and this README. All architectural choices (routing structure, state approach, chart choice,
sync-pipeline UX tradeoff) were directed and reviewed rather than accepted blindly -- see the
tradeoffs called out throughout this document.

## Verifying the app

Type-checking and the production build were run and pass (`npx tsc -b`, `npm run build`).
The full golden path (empty dashboard -> create profile -> run pipeline -> watch the 3-stage
status -> browse queries with filters -> recheck a query -> view recommendations grouped by
priority -> view run history -> toggle dark mode) was driven end-to-end in a real headless
Chromium browser against the actual Flask backend (mock mode, no API key) with zero console
errors.
