import { Navigate, Route, Routes } from 'react-router'
import { getAuthSession } from './features/auth/authService'
import { LoginPage } from './features/auth/pages/LoginPage'
import { SignUpPage } from './features/auth/pages/SignUpPage'
import { ProjectPage } from './features/projects/pages/ProjectPage'

export function AppRouter() {
  const isAuthenticated = getAuthSession() !== null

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
          isAuthenticated ? <Navigate to="/project" replace /> : <LoginPage />
        }
      />
      <Route path="/sign-up" element={<SignUpPage />} />
      <Route
        path="/project"
        element={
          isAuthenticated ? <ProjectPage /> : <Navigate to="/login" replace />
        }
      />
    </Routes>
  )
}
