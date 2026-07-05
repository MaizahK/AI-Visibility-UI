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
`NumberedPagination`, `SearchInput`, `StatTile`, `RankedList`, `Sparkline`, `Skeleton`,
`EmptyState`, `ErrorBanner`) rather than pulling in a full component library -- the surface
area needed here is small enough that a shadcn/ui-style "own the code" approach keeps the
bundle light and the components easy to read end-to-end.

**Charting:** Recharts, for the volume-vs-difficulty opportunity scatter (Queries tab) and
the Share of Voice by Competitor bar chart (Overview).

## Design: matched to a supplied Figma reference

Once a hiring-team screenshot of the intended design ("AI Search Visibility" dashboard --
stat tiles, ranked source/brand lists, a Recent Mentions table, an AI Visibility Score card,
a Share of Voice bar chart) was shared, the Overview tab was rebuilt to match it directly
rather than staying with an earlier from-spec layout. A few decisions worth calling out:

- **Color palette.** The mock's violet + warm-tan pair was picked up as `brand`/`sand` in
  `tailwind.config.js` and validated as a categorical pair (lightness band, chroma floor, CVD
  separation, contrast vs. surface) using Anthropic's dataviz-skill palette validator before
  use -- see the comments in `tailwind.config.js` for the exact values and validation notes.
  The light-mode tan slot lands under the 3:1 contrast floor by design (a warm, desaturated
  tan reads better at that lightness), which the validator flags as needing visible direct
  labels rather than color alone -- satisfied here by the bar chart's inline `%` labels and
  the always-present legend.
- **No fabricated numbers.** Several of the mock's panels (Total Mentions, Top Source
  Domains, Top Brand Entities, Share of Voice by Competitor) need data no existing backend
  endpoint provided. Rather than compute fake placeholders client-side, the backend gained a
  `cited_domains` field per query (which domains Agent 2 simulated as likely cited) and a new
  `GET /profiles/{uuid}/insights` endpoint that aggregates real rows into every one of these
  figures -- see the backend README's "Dashboard insights aggregation" section for exactly how
  each number is derived.
- **"AI Engine" selector is presentational.** The pipeline simulates generic AI-assistant
  visibility rather than checking each engine individually, so this dropdown doesn't re-run
  anything. It does drive the "Platform" column in Recent Mentions, which is an honest use of
  the selection (it labels what's currently being viewed) rather than implying real per-engine
  data that doesn't exist.
- **The Recent Mentions search box is real**, not decorative: it hits the backend's new
  `?search=` query param (a case-insensitive substring match on query text), so typing there
  genuinely filters the full result set server-side, with the same pagination as everything
  else.
- **The written spec's required Queries-tab controls (min-score slider, status dropdown,
  sortable columns, recheck button) were kept** even though the mock's own Recent Mentions
  table doesn't show them -- the two views serve different jobs (Overview is a glanceable
  summary; Queries is the power-user filter/sort/recheck workflow the brief explicitly asks
  for), so they intentionally diverge in richness rather than being collapsed into one.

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
    useInsights.ts          dashboard aggregates (mentions/volume/top domains/SOV/delta)
    useQueries.ts           filtered/searched/paginated queries + recheck action
    useRecommendations.ts   recommendations list
    useRuns.ts              pipeline run history
    usePipeline.ts          triggers a run and drives the 3-stage progress UI (see below)
    useDarkMode.ts          persisted dark-mode toggle
  components/
    ui/                    generic primitives -- Button, Card, Badge, Select, Slider,
                           Pagination, NumberedPagination, SearchInput, StatTile,
                           RankedList, Sparkline, Skeleton, EmptyState, ErrorBanner,
                           Spinner, icons.tsx (small inline SVG icon set)
    layout/AppShell.tsx     sidebar nav + header + dark-mode toggle
    ProfileCard/            dashboard summary card
    QueryTable/             filterable/sortable query table w/ opportunity bar,
                           sparkline trend, and recheck button
    OpportunityChart/       volume-vs-difficulty scatter chart (Queries tab)
    RecentMentionsTable/    Overview-tab mentions table (Query/Platform/Mentioned/
                           Volume/Sources/Snippet/SOV/Intent/Last Checked)
    ShareOfVoiceChart/      horizontal bar chart, target vs. named competitors
    RecommendationCard/     single recommendation card
    PipelineStatus/         3-stage run progress + trigger button
  pages/
    Dashboard.tsx            list of all profiles
    CreateProfile.tsx        registration form
    ProfileDetail.tsx        header (title/subtitle/AI Engine selector) + Run Pipeline
                            button + tab nav (layout route)
    ProfileOverview.tsx       stat tiles, ranked lists, Recent Mentions, AI Visibility
                            Score, Share of Voice -- the Figma-matched view (index tab)
    QueriesView.tsx           opportunity chart + filter/sort controls + table + pagination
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
`api.getProfile`, `api.getInsights`, `api.runPipeline`, `api.listQueries`,
`api.listRecommendations`, `api.listRuns`, `api.recheckQuery`) -- pages and components never
call `fetch` directly. Errors are normalized into a typed `ApiError` and rendered via
`ErrorBanner` with a retry action wired to each hook's `refetch`.

**Note:** `GET /api/v1/profiles` (list all profiles) and `GET /api/v1/profiles/{uuid}/insights`
are used by the Dashboard and Overview respectively but aren't in the assessment's prescribed
backend endpoint list -- both were added to the backend as necessary, additive extensions
(documented in the backend README).

## UI/UX requirements checklist

- **Responsive**: flex/grid layout tested at 1280px+ and 768px+; sidebar collapses on
  small viewports (`md:` breakpoint); dashboard cards wrap at `lg:`.
- **Loading states**: every async view shows `Skeleton`/`SkeletonRows` while loading.
- **Error states**: every async view shows `ErrorBanner` with a retry button on failure.
- **Data visualisation**: the Share of Voice by Competitor bar chart (target vs. named
  competitors) and the opportunity-score-colored volume-vs-difficulty scatter chart on the
  Queries tab.
- **Pipeline trigger with status feedback**: `PipelineStatus` + `usePipeline` (see above).
- **Filter/sort controls**: min-score slider + visibility-status dropdown on the Queries
  view filter server-side; the Volume/Difficulty/Opportunity column headers are also
  clickable to re-sort the currently loaded page client-side. The Overview's Recent Mentions
  table has its own real, server-side text search.
- **Navigation**: sidebar (Dashboard / Create Profile) + tab nav within a profile.
- **Bonus implemented**: dark mode (persisted, system-preference default), pagination with
  page-size control (Queries tab) and a numbered-page variant (Overview, matching the Figma
  reference), an opportunity-score sparkline inline in each query row (`Sparkline`, fed by the
  backend's `score_history` field -- shows "--" until a query has been rechecked at least
  once, since a single point has no trend to draw), and component unit tests (Vitest + React
  Testing Library -- 18 tests across `QueryTable`, `RecommendationCard`, `PipelineStatus`,
  `NumberedPagination`, `RecentMentionsTable`, and `ShareOfVoiceChart`).

## AI tools used

Built with Claude Code (Anthropic's CLI agent) for scaffolding, component implementation,
and this README. All architectural choices (routing structure, state approach, chart choice,
sync-pipeline UX tradeoff, the palette-validation approach) were directed and reviewed rather
than accepted blindly -- see the tradeoffs called out throughout this document.

## Verifying the app

Type-checking, unit tests, and the production build were run and pass (`npx tsc -b`,
`npx vitest run`, `npm run build`). The full golden path (empty dashboard -> create profile
-> run pipeline -> watch the 3-stage status -> browse the Overview's stat tiles/ranked
lists/Recent Mentions search/AI Visibility Score/Share of Voice chart -> browse Queries with
filters and sorting -> recheck a query -> view recommendations grouped by priority -> view
run history -> toggle dark mode) was driven end-to-end in a real headless Chromium browser
against the actual Flask backend (mock mode, no API key) with zero console errors, and
screenshotted against the supplied design reference to confirm the match.
