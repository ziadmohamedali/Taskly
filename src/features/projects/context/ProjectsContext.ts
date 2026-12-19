import { createContext } from 'react'
import type { CreateProjectInput, Project } from '../types/project.types'

export interface ProjectsContextValue {
  projects: Project[]
  isLoading: boolean
  error: string
  createProject: (input: CreateProjectInput) => Promise<Project>
  reloadProjects: () => void
}

export const ProjectsContext = createContext<ProjectsContextValue | undefined>(
  undefined,
)
