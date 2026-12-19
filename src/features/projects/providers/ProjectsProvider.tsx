import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { createProject, getProjects } from '../services/project.service'
import { ProjectsContext } from '../context/ProjectsContext'
import type { CreateProjectInput, Project } from '../types/project.types'

interface ProjectsProviderProps {
  children: ReactNode
}

function getProjectError(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return 'Projects could not be loaded. Please try again.'
}

function mergeCreatedProjects(
  serverProjects: Project[],
  createdProjects: Project[],
): Project[] {
  const notReturnedByServer = createdProjects.filter(
    (createdProject) =>
      !serverProjects.some(
        (serverProject) =>
          (createdProject.id !== null &&
            serverProject.id === createdProject.id) ||
          (createdProject.id === null &&
            serverProject.name === createdProject.name &&
            serverProject.description === createdProject.description),
      ),
  )
  return [...notReturnedByServer, ...serverProjects]
}

export function ProjectsProvider({ children }: ProjectsProviderProps) {
  const { session } = useAuth()
  const accessToken = session?.session.access_token
  return (
    <ProjectsStateProvider
      accessToken={accessToken}
      key={accessToken ?? 'unauthenticated'}
    >
      {children}
    </ProjectsStateProvider>
  )
}

interface ProjectsStateProviderProps {
  accessToken: string | undefined
  children: ReactNode
}

function ProjectsStateProvider({
  accessToken,
  children,
}: ProjectsStateProviderProps) {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(Boolean(accessToken))
  const [error, setError] = useState('')
  const [reloadVersion, setReloadVersion] = useState(0)
  const createdProjects = useRef<Project[]>([])

  useEffect(() => {
    let active = true
    if (!accessToken) return

    void getProjects(accessToken)
      .then((loadedProjects) => {
        if (!active) return
        createdProjects.current = createdProjects.current.filter(
          (createdProject) =>
            !loadedProjects.some(
              (loadedProject) =>
                (createdProject.id !== null &&
                  loadedProject.id === createdProject.id) ||
                (createdProject.id === null &&
                  loadedProject.name === createdProject.name &&
                  loadedProject.description === createdProject.description),
            ),
        )
        setProjects(
          mergeCreatedProjects(loadedProjects, createdProjects.current),
        )
      })
      .catch((loadError: unknown) => {
        if (active) setError(getProjectError(loadError))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [accessToken, reloadVersion])

  const create = useCallback(
    async (input: CreateProjectInput) => {
      if (!accessToken) {
        throw new Error('Your session has expired. Please log in again.')
      }

      const project = await createProject(input, accessToken)
      createdProjects.current = [project, ...createdProjects.current]
      setProjects((currentProjects) => [
        project,
        ...currentProjects.filter(
          (currentProject) =>
            project.id === null || currentProject.id !== project.id,
        ),
      ])
      setError('')
      return project
    },
    [accessToken],
  )

  const reloadProjects = useCallback(() => {
    setIsLoading(true)
    setError('')
    setReloadVersion((version) => version + 1)
  }, [])

  const value = useMemo(
    () => ({
      projects,
      isLoading,
      error,
      createProject: create,
      reloadProjects,
    }),
    [projects, isLoading, error, create, reloadProjects],
  )

  return (
    <ProjectsContext.Provider value={value}>
      {children}
    </ProjectsContext.Provider>
  )
}
