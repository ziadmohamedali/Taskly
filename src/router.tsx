import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import {
  getAuthSession,
  LoginRequestError,
  restoreAuthSession,
} from './features/auth/services/auth.service'
import { LoginPage } from './features/auth/pages/LoginPage'
import { ForgotPasswordPage } from './features/auth/pages/ForgotPasswordPage'
import { ProjectPage } from './features/projects/pages/ProjectPage'
import { SignUpPage } from './features/auth/pages/SignUpPage'

export function AppRouter() {
  const location = useLocation()
  const [authReady, setAuthReady] = useState(false)
  const [authError, setAuthError] = useState('')
  const isAuthenticated = getAuthSession() !== null

  useEffect(() => {
    let active = true
    const restoreSession = async () => {
      try {
        await restoreAuthSession()
      } catch (error) {
        if (active) {
          setAuthError(
            error instanceof LoginRequestError
              ? error.message
              : 'Your session could not be restored. Please log in again.',
          )
        }
      } finally {
        if (active) setAuthReady(true)
      }
    }

    void restoreSession()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!authReady || !isAuthenticated) return

    const refreshInterval = window.setInterval(() => {
      void restoreAuthSession()
        .then((session) => {
          if (!session) {
            setAuthError('Your session expired. Please log in again.')
          }
        })
        .catch((error: unknown) => {
          setAuthError(
            error instanceof LoginRequestError
              ? error.message
              : 'Your session could not be refreshed. Please log in again.',
          )
        })
    }, 60_000)

    return () => window.clearInterval(refreshInterval)
  }, [authReady, isAuthenticated, location.pathname])

  if (!authReady) return null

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
          isAuthenticated ? <ProjectPage /> : <Navigate to="/login" replace />
        }
      />
    </Routes>
  )
}
