import { type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { I18nProvider } from '@/lib/i18n'
import { ThemeProvider, useTheme } from '@/lib/theme'
import { StoreProvider, useStore } from '@/lib/data/store'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage, RegisterPage, VerifyPage } from '@/pages/AuthPages'
import { OnboardingPage } from '@/pages/OnboardingPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { ProjectCreatePage, ProjectDetailPage, ProjectsPage } from '@/pages/ProjectsPages'
import { TeamsPage } from '@/pages/TeamsPage'
import { WorkspacePage } from '@/pages/WorkspacePage'
import { PortfolioEditorPage, PortfolioPage, PublicPortfolioPage } from '@/pages/PortfolioPages'
import { NotificationsPage, ProfilePage } from '@/pages/AccountPages'
import { AdminPage } from '@/pages/AdminPage'
import { NotFoundPage, PublicProjectPage } from '@/pages/MiscPages'
import { PublicProjectDetailPage, PublicProjectsPage } from '@/pages/ExplorePages'
import { LearningPage, LearningTrackPage } from '@/pages/LearningPages'
import { ForumPage, ForumThreadPage } from '@/pages/ForumPages'

function RequireAuth({ children, verified = true }: { children: ReactNode; verified?: boolean }) {
  const { session, currentUser } = useStore()
  const location = useLocation()
  if (!session || !currentUser) {
    const destination = `${location.pathname}${location.search}`
    return <Navigate to={`/login?redirect=${encodeURIComponent(destination)}`} replace />
  }
  if (verified && !currentUser.emailVerified) return <Navigate to="/verify" replace />
  return <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify" element={<RequireAuth verified={false}><VerifyPage /></RequireAuth>} />
      <Route path="/p/:slug" element={<PublicPortfolioPage />} />
      <Route path="/p/projects/:slug" element={<PublicProjectPage />} />

      {/* Public, no-login browsing: visitors can explore before deciding to sign in. */}
      <Route path="/explore/projects" element={<PublicProjectsPage />} />
      <Route path="/explore/projects/:id" element={<PublicProjectDetailPage />} />
      <Route path="/explore/learn" element={<LearningPage />} />
      <Route path="/explore/learn/:trackId" element={<LearningTrackPage />} />
      <Route path="/explore/forum" element={<ForumPage />} />
      <Route path="/explore/forum/:threadId" element={<ForumThreadPage />} />

      <Route path="/onboarding/assessment" element={<RequireAuth><OnboardingPage /></RequireAuth>} />
      <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
      <Route path="/projects" element={<RequireAuth><ProjectsPage /></RequireAuth>} />
      <Route path="/projects/new" element={<RequireAuth><ProjectCreatePage /></RequireAuth>} />
      <Route path="/projects/:id" element={<RequireAuth><ProjectDetailPage /></RequireAuth>} />
      <Route path="/projects/:id/edit" element={<RequireAuth><ProjectCreatePage edit /></RequireAuth>} />
      <Route path="/teams" element={<RequireAuth><TeamsPage /></RequireAuth>} />
      <Route path="/workspace/:projectId" element={<RequireAuth><WorkspacePage /></RequireAuth>} />
      <Route path="/workspace/:projectId/tasks/:taskId" element={<RequireAuth><WorkspacePage /></RequireAuth>} />
      <Route path="/portfolio" element={<RequireAuth><PortfolioPage /></RequireAuth>} />
      <Route path="/portfolio/new" element={<RequireAuth><PortfolioEditorPage /></RequireAuth>} />
      <Route path="/portfolio/:id/edit" element={<RequireAuth><PortfolioEditorPage /></RequireAuth>} />
      <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
      <Route path="/notifications" element={<RequireAuth><NotificationsPage /></RequireAuth>} />
      <Route path="/admin" element={<RequireAuth><AdminPage /></RequireAuth>} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

function ToasterHost() {
  const { theme } = useTheme()
  return <Toaster theme={theme} position="top-right" richColors closeButton />
}

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <StoreProvider>
          <BrowserRouter basename={import.meta.env.VITE_BASE_PATH || '/'}>
            <AppRoutes />
            <ToasterHost />
          </BrowserRouter>
        </StoreProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}
