import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { matchPath, useLocation } from 'react-router'
import { useAuth } from '../../auth/hooks/useAuth'
import { ProjectApiError } from '../api/project.api'
import { ProjectContext } from '../context/ProjectContext'
import {
  createProject as createProjectService,
  getProjectErrorMessage,
  getProjects,
  updateProject as updateProjectService,
} from '../services/project.service'
import type { ProjectInput, Project } from '../types/project.types'

interface ProjectProviderProps {
  children: ReactNode
}

interface ProjectSnapshot {
  accessToken: string | null
  projects: Project[]
  isLoading: boolean
  hasLoaded: boolean
  error: string
}

const projectSections = new Set(['tasks', 'members', 'epics', 'edit'])

export function ProjectProvider({ children }: ProjectProviderProps) {
  const { session, expireSession } = useAuth()
  const { pathname } = useLocation()
  const accessToken = session?.session.access_token ?? null
  const requestId = useRef(0)
  const [snapshot, setSnapshot] = useState<ProjectSnapshot>({
    accessToken: null,
    projects: [],
    isLoading: false,
    hasLoaded: false,
    error: '',
  })

  const refreshProjects = useCallback(async () => {
    if (!accessToken) {
      return
    }

    const activeRequestId = ++requestId.current
    setSnapshot((current) => ({
      accessToken,
      projects: current.accessToken === accessToken ? current.projects : [],
      isLoading: true,
      hasLoaded:
        current.accessToken === accessToken ? current.hasLoaded : false,
      error: '',
    }))

    try {
      const loadedProjects = await getProjects(accessToken)
      if (requestId.current === activeRequestId) {
        setSnapshot({
          accessToken,
          projects: loadedProjects,
          isLoading: false,
          hasLoaded: true,
          error: '',
        })
      }
    } catch (requestError) {
      if (requestId.current === activeRequestId) {
        if (
          requestError instanceof ProjectApiError &&
          requestError.status === 401
        ) {
          expireSession()
        }
        setSnapshot((current) => ({
          accessToken,
          projects: current.accessToken === accessToken ? current.projects : [],
          isLoading: false,
          hasLoaded: true,
          error: getProjectErrorMessage(requestError, 'load'),
        }))
      }
    }
  }, [accessToken, expireSession])

  useEffect(() => {
    if (!accessToken) return

    const activeRequestId = ++requestId.current
    const loadProjects = async () => {
      try {
        const loadedProjects = await getProjects(accessToken)
        if (requestId.current === activeRequestId) {
          setSnapshot({
            accessToken,
            projects: loadedProjects,
            isLoading: false,
            hasLoaded: true,
            error: '',
          })
        }
      } catch (requestError) {
        if (requestId.current === activeRequestId) {
          if (
            requestError instanceof ProjectApiError &&
            requestError.status === 401
          ) {
            expireSession()
          }
          setSnapshot((current) => ({
            accessToken,
            projects:
              current.accessToken === accessToken ? current.projects : [],
            isLoading: false,
            hasLoaded: true,
            error: getProjectErrorMessage(requestError, 'load'),
          }))
        }
      }
    }

    void loadProjects()
    return () => {
      requestId.current += 1
    }
  }, [accessToken, expireSession])

  const createProject = useCallback(
    async (input: ProjectInput) => {
      if (!accessToken) {
        throw new Error('Please sign in again before creating a project.')
      }

      try {
        await createProjectService(input, accessToken)
      } catch (requestError) {
        if (
          requestError instanceof ProjectApiError &&
          requestError.status === 401
        ) {
          expireSession()
        }
        throw requestError
      }
      requestId.current += 1
      await refreshProjects()
    },
    [accessToken, expireSession, refreshProjects],
  )

  const updateProject = useCallback(
    async (projectId: string, input: ProjectInput) => {
      if (!accessToken) {
        throw new Error('Please sign in again before editing a project.')
      }

      try {
        await updateProjectService(projectId, input, accessToken)
      } catch (requestError) {
        if (
          requestError instanceof ProjectApiError &&
          requestError.status === 401
        ) {
          expireSession()
        }
        throw requestError
      }
      await refreshProjects()
    },
    [accessToken, expireSession, refreshProjects],
  )

  const projectRoute = matchPath(
    { path: '/project/:projectId/:section', end: true },
    pathname,
  )
  const routeSection = projectRoute?.params.section
  const routeProjectId =
    routeSection && projectSections.has(routeSection)
      ? (projectRoute?.params.projectId ?? null)
      : null
  const hasCurrentSnapshot = snapshot.accessToken === accessToken
  const projects = hasCurrentSnapshot ? snapshot.projects : []
  const isLoading =
    accessToken !== null && (hasCurrentSnapshot ? snapshot.isLoading : true)
  const hasLoaded =
    accessToken === null || (hasCurrentSnapshot && snapshot.hasLoaded)
  const error = hasCurrentSnapshot ? snapshot.error : ''
  const activeProject = routeProjectId
    ? (projects.find((project) => project.id === routeProjectId) ?? null)
    : null

  return (
    <ProjectContext.Provider
      value={{
        projects,
        activeProject,
        isOnProjectRoute: routeProjectId !== null,
        isLoading,
        hasLoaded,
        error,
        refreshProjects,
        createProject,
        updateProject,
      }}
    >
      {children}
    </ProjectContext.Provider>
  )
}
