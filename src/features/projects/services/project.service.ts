import { createProjectRequest, getProjectsRequest } from '../api/projects.api'
import type { CreateProjectInput, Project } from '../types/project.types'

export async function createProject(
  input: CreateProjectInput,
  accessToken: string,
): Promise<Project> {
  if (!accessToken) {
    throw new Error('Your session has expired. Please log in again.')
  }

  return createProjectRequest(input, accessToken)
}

export async function getProjects(accessToken: string): Promise<Project[]> {
  if (!accessToken) {
    throw new Error('Your session has expired. Please log in again.')
  }

  return getProjectsRequest(accessToken)
}
