import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { ProjectApiError } from '../api/project.api'

interface ResourceSnapshot<T> {
  projectId: string
  data: T | null
  error: unknown
}

/**
 * Loads one resource of the project in the route. `load` must be a stable
 * reference, such as a function exported by a service.
 */
export function useProjectResource<T>(
  projectId: string,
  load: (projectId: string, accessToken: string) => Promise<T>,
) {
  const { session, expireSession } = useAuth()
  const accessToken = session?.session.access_token ?? null
  const [attempt, setAttempt] = useState(0)
  const [snapshot, setSnapshot] = useState<ResourceSnapshot<T> | null>(null)

  useEffect(() => {
    if (!accessToken) return

    let active = true
    load(projectId, accessToken)
      .then((data) => {
        if (active) setSnapshot({ projectId, data, error: null })
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof ProjectApiError && error.status === 401) {
          expireSession()
        }
        // A refreshed access token reloads in the background; if that fails,
        // keep showing what is already on screen.
        setSnapshot((current) =>
          current?.projectId === projectId && current.data !== null
            ? current
            : { projectId, data: null, error },
        )
      })
    return () => {
      active = false
    }
  }, [accessToken, attempt, expireSession, load, projectId])

  const retry = useCallback(() => {
    setSnapshot(null)
    setAttempt((count) => count + 1)
  }, [])

  const current = snapshot?.projectId === projectId ? snapshot : null

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    isLoading: current === null,
    retry,
  }
}
