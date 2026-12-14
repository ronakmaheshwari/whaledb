import { Route, Routes } from "react-router-dom"

import { AppShell } from "@/components/layout/app-shell"
import { ProtectedRoute } from "@/components/protected-route"
import { ScrollManager } from "@/components/scroll-manager"
import { DashboardPage } from "@/pages/dashboard"
import { DatabaseDetailPage } from "@/pages/database-detail"
import { DocsPage } from "@/pages/docs"
import { ForgotPasswordPage } from "@/pages/forgot-password"
import { LandingPage } from "@/pages/landing"
import { LoginPage } from "@/pages/login"
import { NotFoundPage } from "@/pages/not-found"
import { ProjectDetailPage } from "@/pages/project-detail"
import { ResetPasswordPage } from "@/pages/reset-password"
import { SettingsPage } from "@/pages/settings"
import { SignupPage } from "@/pages/signup"

export function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/docs" element={<DocsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route
              path="projects/:projectId"
              element={<ProjectDetailPage />}
            />
            <Route
              path="databases/:databaseId"
              element={<DatabaseDetailPage />}
            />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default App
