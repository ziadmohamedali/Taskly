import {
  createProjectRequest,
  getProjectMembersRequest,
  getProjectRequest,
  getProjectsRequest,
  ProjectApiError,
  updateProjectRequest,
} from '../api/project.api'
import type {
  Project,
  ProjectInput,
  ProjectMember,
} from '../types/project.types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseProject(value: unknown): Project {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.created_at !== 'string' ||
    (value.description !== undefined &&
      value.description !== null &&
      typeof value.description !== 'string')
  ) {
    throw new ProjectApiError(
      'The project service returned an invalid project.',
      0,
    )
  }

  return {
    id: value.id,
    name: value.name,
    description:
      typeof value.description === 'string' ? value.description : null,
    created_at: value.created_at,
  }
}

export async function getProjects(accessToken: string): Promise<Project[]> {
  const response = await getProjectsRequest(accessToken)
  if (!Array.isArray(response)) {
    throw new ProjectApiError(
      'The project service returned an invalid project list.',
      0,
    )
  }

  return response.map(parseProject)
}

export async function createProject(
  input: ProjectInput,
  accessToken: string,
): Promise<void> {
  await createProjectRequest(input, accessToken)
}

export async function getProject(
  projectId: string,
  accessToken: string,
): Promise<Project> {
  const response = await getProjectRequest(projectId, accessToken)
  if (!Array.isArray(response) || response.length === 0) {
    throw new ProjectApiError(
      'This project does not exist or you do not have access to it.',
      404,
    )
  }

  return parseProject(response[0])
}

export async function updateProject(
  projectId: string,
  input: ProjectInput,
  accessToken: string,
): Promise<void> {
  const updatedRows = await updateProjectRequest(projectId, input, accessToken)
  // Row-level security filters out rows the user may not edit instead of failing.
  if (Array.isArray(updatedRows) && updatedRows.length === 0) {
    throw new ProjectApiError(
      'You do not have permission to edit this project.',
      403,
    )
  }
}

function parseProjectMember(value: unknown): ProjectMember {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.user_id !== 'string'
  ) {
    throw new ProjectApiError(
      'The project service returned an invalid project member.',
      0,
    )
  }

  return {
    id: value.id,
    userId: value.user_id,
    role: typeof value.role === 'string' ? value.role : '',
  }
}

export async function getProjectMembers(
  projectId: string,
  accessToken: string,
): Promise<ProjectMember[]> {
  const response = await getProjectMembersRequest(projectId, accessToken)
  if (!Array.isArray(response)) {
    throw new ProjectApiError(
      'The project service returned an invalid member list.',
      0,
    )
  }

  return response.map(parseProjectMember)
}

export function getProjectLoadErrorMessage(error: unknown): string {
  // PostgREST answers 400 when the id in the address is not a valid UUID.
  if (
    error instanceof ProjectApiError &&
    (error.status === 400 || error.status === 404)
  ) {
    return 'This project does not exist or you do not have access to it.'
  }
  return "We're having trouble retrieving this project right now. Please try again in a moment."
}

export function getProjectUpdateErrorMessage(error: unknown): string {
  return error instanceof ProjectApiError
    ? `Failed to update project: ${error.message}`
    : 'Failed to update project. Please try again.'
}

export function getProjectErrorMessage(
  error: unknown,
  action: 'load' | 'create',
): string {
  if (!(error instanceof ProjectApiError)) {
    return action === 'load'
      ? 'Projects could not be loaded. Please try again.'
      : 'The project could not be created. Please try again.'
  }

  if (error.kind === 'configuration') {
    return 'Project management is not configured. Please contact support.'
  }
  if (error.kind === 'network') {
    return "We couldn't connect to the project service. Check your connection and try again."
  }
  if (error.status === 401 || error.status === 403) {
    return 'Your session could not be verified. Please sign in again.'
  }
  if (error.status >= 500) {
    return action === 'load'
      ? 'Projects are temporarily unavailable. Please try again.'
      : 'The project could not be created right now. Please try again.'
  }

  return error.message
}
