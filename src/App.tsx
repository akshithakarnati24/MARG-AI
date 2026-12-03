import { Navigate, Route, Routes } from "react-router-dom";
import { MargProvider } from "./context/MargContext";
import { ErrorBoundary } from "./components/ui";
import { AppShell } from "./components/AppShell";
import { LandingPage } from "./pages/LandingPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { CareerDnaPage } from "./pages/CareerDnaPage";
import { DashboardPage } from "./pages/DashboardPage";
import { CareerExplorerPage } from "./pages/CareerExplorerPage";
import { FutureSimulatorPage } from "./pages/FutureSimulatorPage";
import { RoadmapPage } from "./pages/RoadmapPage";
import { MissionModePage } from "./pages/MissionModePage";
import { SkillGraphPage } from "./pages/SkillGraphPage";
import { AiAgentPage } from "./pages/AiAgentPage";

/** Router is shared by the browser entrypoint and real route-rendering tests. */
export function MargApp() {
  return (
    <ErrorBoundary>
      <MargProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AppShell />}>
            <Route path="onboarding" element={<OnboardingPage />} />
            <Route path="dna" element={<CareerDnaPage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="explorer" element={<CareerExplorerPage />} />
            <Route path="simulator" element={<FutureSimulatorPage />} />
            <Route path="roadmap" element={<RoadmapPage />} />
            <Route path="missions" element={<MissionModePage />} />
            <Route path="skills" element={<SkillGraphPage />} />
            <Route path="agent" element={<AiAgentPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MargProvider>
    </ErrorBoundary>
  );
}
