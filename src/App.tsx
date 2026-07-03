import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { Dashboard } from "./pages/Dashboard";
import { CreateProfile } from "./pages/CreateProfile";
import { ProfileDetail } from "./pages/ProfileDetail";
import { ProfileOverview } from "./pages/ProfileOverview";
import { QueriesView } from "./pages/QueriesView";
import { RecommendationsView } from "./pages/RecommendationsView";
import { PipelineRunsView } from "./pages/PipelineRunsView";

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/profiles/new" element={<CreateProfile />} />
          <Route path="/profiles/:profileUuid" element={<ProfileDetail />}>
            <Route index element={<ProfileOverview />} />
            <Route path="queries" element={<QueriesView />} />
            <Route path="recommendations" element={<RecommendationsView />} />
            <Route path="runs" element={<PipelineRunsView />} />
          </Route>
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
