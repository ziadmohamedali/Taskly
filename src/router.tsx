import { Navigate, Route, Routes } from 'react-router'
import { useAuth } from './features/auth/hooks/useAuth'
import { LoginPage } from './features/auth/pages/LoginPage'
import { ForgotPasswordPage } from './features/auth/pages/ForgotPasswordPage'
import { ProjectPage } from './features/projects/pages/ProjectPage'
import { CreateProjectPage } from './features/projects/pages/CreateProjectPage'
import { SignUpPage } from './features/auth/pages/SignUpPage'

export function AppRouter() {
  const { session, isLoading, authError } = useAuth()
  const isAuthenticated = session !== null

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
              state={authError ? { authError } : undefined}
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
              state={authError ? { authError } : undefined}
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
