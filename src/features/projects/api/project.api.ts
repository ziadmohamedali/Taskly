import { getSupabaseConfig } from '../../../lib/supabaseConfig'
import type { ProjectInput } from '../types/project.types'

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

interface RequestOptions {
  method: 'GET' | 'POST' | 'PATCH'
  accessToken: string
  resource?: 'projects' | 'project_members'
  filter?: Record<string, string>
  returnUpdatedRows?: boolean
  body?: ProjectInput
}

function getEndpoint(
  baseUrl: string,
  { resource = 'projects', filter = {} }: RequestOptions,
): string {
  const endpoint = new URL(`/rest/v1/${resource}`, baseUrl)
  for (const [column, value] of Object.entries(filter)) {
    endpoint.searchParams.set(column, `eq.${value}`)
  }
  return endpoint.toString()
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

function getResponseMessage(body: unknown): string {
  if (typeof body === 'string') return body
  if (typeof body !== 'object' || body === null) return ''

  const response = body as Record<string, unknown>
  for (const key of ['message', 'details', 'hint', 'error_description']) {
    if (typeof response[key] === 'string') return response[key]
  }
  return ''
}

async function request(options: RequestOptions): Promise<unknown> {
  const config = getSupabaseConfig()
  if (!config) {
    throw new ProjectApiError(
      'Project management is not configured.',
      0,
      'configuration',
    )
  }

  let response: Response
  try {
    response = await fetch(getEndpoint(config.url, options), {
      method: options.method,
      headers: {
        apikey: config.apiKey,
        Authorization: `Bearer ${options.accessToken}`,
        'Content-Type': 'application/json',
        ...(options.returnUpdatedRows
          ? { Prefer: 'return=representation' }
          : {}),
      },
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
    })
  } catch {
    throw new ProjectApiError(
      "We couldn't connect to the project service.",
      0,
      'network',
    )
  }

  const body = await readResponseBody(response)
  if (!response.ok) {
    throw new ProjectApiError(
      getResponseMessage(body) || 'The project request failed.',
      response.status,
    )
  }

  return body
}

export function getProjectsRequest(accessToken: string): Promise<unknown> {
  return request({ method: 'GET', accessToken })
}

export function createProjectRequest(
  input: ProjectInput,
  accessToken: string,
): Promise<unknown> {
  return request({ method: 'POST', accessToken, body: input })
}

export function getProjectRequest(
  projectId: string,
  accessToken: string,
): Promise<unknown> {
  return request({ method: 'GET', accessToken, filter: { id: projectId } })
}

export function updateProjectRequest(
  projectId: string,
  input: ProjectInput,
  accessToken: string,
): Promise<unknown> {
  return request({
    method: 'PATCH',
    accessToken,
    filter: { id: projectId },
    body: input,
    returnUpdatedRows: true,
  })
}

export function getProjectMembersRequest(
  projectId: string,
  accessToken: string,
): Promise<unknown> {
  return request({
    method: 'GET',
    accessToken,
    resource: 'project_members',
    filter: { project_id: projectId },
  })
}
