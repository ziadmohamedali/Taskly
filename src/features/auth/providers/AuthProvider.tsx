import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AuthContext } from '../context/AuthContext'
import { SupabaseApiError } from '../api/auth.api'
import {
  clearAuthSession,
  getAuthSession,
  getCurrentUser,
  LoginRequestError,
  restoreAuthSession,
  signIn as signInService,
  signOut as signOutService,
} from '../services/auth.service'
import type {
  AuthSession,
  AuthenticatedUser,
  LoginInput,
  SupabaseUser,
} from '../types/auth.types'

interface AuthProviderProps {
  children: ReactNode
}

function toAuthenticatedUser(user: SupabaseUser): AuthenticatedUser {
  const metadata = user.user_metadata
  const name =
    typeof metadata?.name === 'string' && metadata.name.trim()
      ? metadata.name.trim()
      : null
  const jobTitle =
    typeof metadata?.job_title === 'string' && metadata.job_title.trim()
      ? metadata.job_title.trim()
      : null

  return {
    id: user.id,
    email: user.email ?? '',
    name,
    jobTitle,
  }
}

function getProfileError(error: unknown): string {
  if (error instanceof SupabaseApiError && error.kind === 'configuration') {
    return 'Account information is not configured. Please contact support.'
  }
  if (error instanceof SupabaseApiError && error.kind === 'network') {
    return "We couldn't connect to load your account information."
  }
  return 'Your account information could not be loaded. You can try refreshing the page.'
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [profileError, setProfileError] = useState('')

  const expireSession = useCallback(() => {
    clearAuthSession()
    setSession(null)
    setUser(null)
    setProfileError('')
    setAuthError('Your session expired. Please log in again.')
  }, [])

  useEffect(() => {
    let active = true

    const restoreSession = async () => {
      try {
        const restoredSession = await restoreAuthSession()
        if (!active) return
        setSession(restoredSession)
        if (restoredSession) {
          try {
            const profile = await getCurrentUser(
              restoredSession.session.access_token,
            )
            if (!active) return
            setUser(toAuthenticatedUser(profile))
          } catch (error) {
            if (!active) return
            if (
              error instanceof SupabaseApiError &&
              (error.status === 401 || error.status === 403)
            ) {
              expireSession()
            } else {
              setProfileError(getProfileError(error))
            }
          }
        }
      } catch (error) {
        if (active) {
          setAuthError(
            error instanceof LoginRequestError
              ? error.message
              : 'Your session could not be restored. Please log in again.',
          )
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void restoreSession()
    return () => {
      active = false
    }
  }, [expireSession])

  useEffect(() => {
    if (!session) return

    const refreshInterval = window.setInterval(() => {
      void restoreAuthSession()
        .then((refreshedSession) => {
          if (!refreshedSession) {
            setSession(null)
            setUser(null)
            setAuthError('Your session expired. Please log in again.')
            return
          }
          setSession(refreshedSession)
        })
        .catch((error: unknown) => {
          if (!getAuthSession()) {
            setSession(null)
            setUser(null)
          }
          setAuthError(
            error instanceof LoginRequestError
              ? error.message
              : 'Your session could not be refreshed. Please log in again.',
          )
        })
    }, 60_000)

    return () => window.clearInterval(refreshInterval)
  }, [session])

  const signIn = useCallback(async (input: LoginInput, rememberMe: boolean) => {
    const newSession = await signInService(input, rememberMe)
    setSession(newSession)
    setAuthError('')
    setProfileError('')

    try {
      const profile = await getCurrentUser(newSession.session.access_token)
      setUser(toAuthenticatedUser(profile))
    } catch (error) {
      if (
        error instanceof SupabaseApiError &&
        (error.status === 401 || error.status === 403)
      ) {
        clearAuthSession()
        setSession(null)
        setUser(null)
        throw new LoginRequestError(
          'Your session could not be verified. Please log in again.',
        )
      }
      setUser(null)
      setProfileError(getProfileError(error))
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      await signOutService()
    } finally {
      setSession(null)
      setUser(null)
      setAuthError('')
      setProfileError('')
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        isLoading,
        authError,
        profileError,
        expireSession,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
