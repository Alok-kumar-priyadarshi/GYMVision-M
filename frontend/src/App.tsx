import { Navigate, Route, Routes } from "react-router";

import { Layout } from "./components/Layout";
import { RequireLogin } from "./components/RequireLogin";
import { ExercisesPage } from "./pages/ExercisesPage";
import { HistoryPage } from "./pages/HistoryPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { PlanPage } from "./pages/PlanPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SettingsPage } from "./pages/SettingsPage";
import { SummaryPage } from "./pages/SummaryPage";
import { WorkoutPage } from "./pages/WorkoutPage";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage key="login" isNew={false} />} />
        <Route path="/register" element={<LoginPage key="register" isNew />} />
        <Route element={<RequireLogin />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/plan" element={<PlanPage />} />
          <Route path="/exercises" element={<ExercisesPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/workouts/:sessionId" element={<SummaryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route element={<RequireLogin />}>
        <Route path="/workout" element={<WorkoutPage />} />
        <Route path="/exercises/:exerciseId" element={<WorkoutPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
