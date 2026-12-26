import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useAuth } from './features/auth/hooks/useAuth'
import { LoginPage } from './features/auth/pages/LoginPage'
import { ForgotPasswordPage } from './features/auth/pages/ForgotPasswordPage'
import { ResetPasswordPage } from './features/auth/pages/ResetPasswordPage'
import { RecoveryLinkHandler } from './features/auth/components/RecoveryLinkHandler'
import { isRecoveryHash } from './features/auth/services/recovery.service'
import { ProjectPage } from './features/projects/pages/ProjectPage'
import { CreateProjectPage } from './features/projects/pages/CreateProjectPage'
import { EditProjectPage } from './features/projects/pages/EditProjectPage'
import { ProjectMembersPage } from './features/projects/pages/ProjectMembersPage'
import { ProjectSectionPage } from './features/projects/pages/ProjectSectionPage'
import { SignUpPage } from './features/auth/pages/SignUpPage'

export function AppRouter() {
  const { session, isLoading, authError } = useAuth()
  const { hash, state } = useLocation()
  const isAuthenticated = session !== null
  const routeState =
    typeof state === 'object' && state !== null
      ? (state as Record<string, unknown>)
      : {}
  const loginRedirectState = {
    ...(typeof routeState.authError === 'string'
      ? { authError: routeState.authError }
      : authError
        ? { authError }
        : {}),
    ...(typeof routeState.authNotice === 'string'
      ? { authNotice: routeState.authNotice }
      : {}),
  }
  const hasLoginRedirectState = Object.keys(loginRedirectState).length > 0

  // Supabase returns to the site URL, so a recovery link can arrive on any path.
  if (isRecoveryHash(hash)) return <RecoveryLinkHandler hash={hash} />

  if (isLoading) {
    return (
      <main
        aria-live="polite"
        className="font-taskly-inter text-taskly-text-secondary bg-taskly-background grid min-h-screen place-items-center px-6 text-sm"
        role="status"
      >
        Restoring your session…
      </main>
    )
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate to={isAuthenticated ? '/project' : '/sign-up'} replace />
        }
      />
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/project" replace />
          ) : (
            <LoginPage authError={authError} />
          )
        }
      />
      <Route
        path="/forgot-password"
        element={
          isAuthenticated ? (
            <Navigate to="/project" replace />
          ) : (
            <ForgotPasswordPage />
          )
        }
      />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/sign-up"
        element={
          isAuthenticated ? <Navigate to="/project" replace /> : <SignUpPage />
        }
      />
      <Route
        path="/project"
        element={
          isAuthenticated ? (
            <ProjectPage />
          ) : (
            <Navigate
              replace
              state={hasLoginRedirectState ? loginRedirectState : undefined}
              to="/login"
            />
          )
        }
      />
      <Route
        path="/project/add"
        element={
          isAuthenticated ? (
            <CreateProjectPage />
          ) : (
            <Navigate
              replace
              state={hasLoginRedirectState ? loginRedirectState : undefined}
              to="/login"
            />
          )
        }
      />
      <Route
        path="/project/:projectId/edit"
        element={
          isAuthenticated ? (
            <EditProjectPage />
          ) : (
            <Navigate
              replace
              state={hasLoginRedirectState ? loginRedirectState : undefined}
              to="/login"
            />
          )
        }
      />
      <Route
        path="/project/:projectId/members"
        element={
          isAuthenticated ? (
            <ProjectMembersPage />
          ) : (
            <Navigate
              replace
              state={hasLoginRedirectState ? loginRedirectState : undefined}
              to="/login"
            />
          )
        }
      />
      <Route
        path="/project/:projectId/:section"
        element={
          isAuthenticated ? (
            <ProjectSectionPage />
          ) : (
            <Navigate
              replace
              state={hasLoginRedirectState ? loginRedirectState : undefined}
              to="/login"
            />
          )
        }
      />
      <Route
        path="*"
        element={
          <Navigate to={isAuthenticated ? '/project' : '/login'} replace />
        }
      />
    </Routes>
  )
}
