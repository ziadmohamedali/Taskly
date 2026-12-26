import { createContext } from 'react'
import type { ProjectInput, Project } from '../types/project.types'

export interface ProjectContextValue {
  projects: Project[]
  activeProject: Project | null
  isOnProjectRoute: boolean
  isLoading: boolean
  hasLoaded: boolean
  error: string
  refreshProjects: () => Promise<void>
  createProject: (input: ProjectInput) => Promise<void>
  updateProject: (projectId: string, input: ProjectInput) => Promise<void>
}

export const ProjectContext = createContext<ProjectContextValue | undefined>(
  undefined,
)
