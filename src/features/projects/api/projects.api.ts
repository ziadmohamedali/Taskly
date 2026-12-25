import { getSupabaseConfig } from '../../../lib/supabaseConfig'
import type { CreateProjectInput, Project } from '../types/project.types'

export class ProjectApiError extends Error {
  readonly status: number
  readonly kind: 'configuration' | 'network' | 'response'

  constructor(
    message: string,
    status: number,
    kind: 'configuration' | 'network' | 'response' = 'response',
  ) {
    super(message)
    this.name = 'ProjectApiError'
    this.status = status
    this.kind = kind
  }
}

function getErrorMessage(body: unknown): string {
  if (typeof body === 'string') return body
  if (typeof body !== 'object' || body === null) return ''

  const response = body as Record<string, unknown>
  for (const key of ['message', 'msg', 'error_description', 'error']) {
    if (typeof response[key] === 'string') return response[key]
  }
  return ''
}

async function readResponseBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return undefined

  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

function isProject(value: unknown): value is Project {
  if (typeof value !== 'object' || value === null) return false

  const project = value as Record<string, unknown>
  return (
    (typeof project.id === 'string' || typeof project.id === 'number') &&
    typeof project.name === 'string' &&
    (typeof project.description === 'string' || project.description === null)
  )
}

function getProjectFromResponse(
  body: unknown,
  fallback: CreateProjectInput,
): Project {
  const project = Array.isArray(body) ? body[0] : body
  if (isProject(project)) return project

  return { id: null, name: fallback.name, description: fallback.description }
}

function getSupabaseEndpoint(
  config: NonNullable<ReturnType<typeof getSupabaseConfig>>,
): URL {
  return new URL('/rest/v1/projects', config.url)
}

async function requestError(response: Response): Promise<ProjectApiError> {
  const body = await readResponseBody(response)
  return new ProjectApiError(
    getErrorMessage(body) || 'The project request could not be completed.',
    response.status,
  )
}

export async function getProjectsRequest(
  accessToken: string,
): Promise<Project[]> {
  const config = getSupabaseConfig()
  if (!config) {
    throw new ProjectApiError('Supabase is not configured.', 0, 'configuration')
  }

  const endpoint = getSupabaseEndpoint(config)
  endpoint.searchParams.set('select', 'id,name,description')

  let response: Response
  try {
    response = await fetch(endpoint.toString(), {
      headers: {
        apikey: config.apiKey,
        Authorization: `Bearer ${accessToken}`,
      },
    })
  } catch {
    throw new ProjectApiError(
      'Unable to connect to Supabase. Check your connection and try again.',
      0,
      'network',
    )
  }

  if (!response.ok) throw await requestError(response)

  const body = await readResponseBody(response)
  if (!Array.isArray(body) || !body.every(isProject)) {
    throw new ProjectApiError('The projects response was not valid.', 0)
  }
  return body
}

export async function createProjectRequest(
  input: CreateProjectInput,
  accessToken: string,
): Promise<Project> {
  const config = getSupabaseConfig()
  if (!config) {
    throw new ProjectApiError('Supabase is not configured.', 0, 'configuration')
  }

  let response: Response
  try {
    response = await fetch(getSupabaseEndpoint(config).toString(), {
      method: 'POST',
      headers: {
        apikey: config.apiKey,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(input),
    })
  } catch {
    throw new ProjectApiError(
      'Unable to connect to Supabase. Check your connection and try again.',
      0,
      'network',
    )
  }

  if (!response.ok) throw await requestError(response)

  const body = await readResponseBody(response)
  return getProjectFromResponse(body, input)
}
