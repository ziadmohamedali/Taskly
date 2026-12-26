import {
  getSupabaseConfig,
  type SupabaseConfig,
} from '../../../lib/supabaseConfig'
import type { LoginInput, SignUpPayload } from '../types/auth.types'

export class SupabaseApiError extends Error {
  readonly status: number
  readonly kind: 'configuration' | 'network' | 'response'

  constructor(
    message: string,
    status: number,
    kind: 'configuration' | 'network' | 'response' = 'response',
  ) {
    super(message)
    this.name = 'SupabaseApiError'
    this.status = status
    this.kind = kind
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT'
  body?: object
  accessToken?: string
  query?: Record<string, string>
}

function getAuthEndpoint(
  config: SupabaseConfig,
  path: string,
  query?: Record<string, string>,
): URL {
  const endpoint = new URL(`/auth/v1/${path}`, config.url)
  for (const [key, value] of Object.entries(query ?? {})) {
    endpoint.searchParams.set(key, value)
  }
  return endpoint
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

function responseMessage(body: unknown): string {
  if (typeof body === 'string') return body
  if (typeof body !== 'object' || body === null) return ''

  const response = body as Record<string, unknown>
  for (const key of ['message', 'msg', 'error_description', 'error']) {
    if (typeof response[key] === 'string') return response[key]
  }
  return ''
}

async function request(
  path: string,
  options: RequestOptions = {},
): Promise<unknown> {
  const config = getSupabaseConfig()
  if (!config) {
    throw new SupabaseApiError(
      'Supabase is not configured.',
      0,
      'configuration',
    )
  }

  let response: Response
  try {
    response = await fetch(
      getAuthEndpoint(config, path, options.query).toString(),
      {
        method: options.method ?? 'GET',
        headers: {
          'Content-Type': 'application/json',
          apikey: config.apiKey,
          ...(options.accessToken
            ? { Authorization: `Bearer ${options.accessToken}` }
            : {}),
        },
        ...(options.body ? { body: JSON.stringify(options.body) } : {}),
      },
    )
  } catch {
    throw new SupabaseApiError('Unable to connect to Supabase.', 0, 'network')
  }

  const body = await readResponseBody(response)
  if (!response.ok) {
    throw new SupabaseApiError(
      responseMessage(body) || 'The Supabase request failed.',
      response.status,
    )
  }

  return body
}

export async function signUpRequest(payload: SignUpPayload): Promise<void> {
  await request('signup', { method: 'POST', body: payload })
}

export function signInRequest(input: LoginInput): Promise<unknown> {
  return request('token', {
    method: 'POST',
    query: { grant_type: 'password' },
    body: input,
  })
}

export function refreshSessionRequest(refreshToken: string): Promise<unknown> {
  return request('token', {
    method: 'POST',
    query: { grant_type: 'refresh_token' },
    body: { refresh_token: refreshToken },
  })
}

export function getCurrentUserRequest(accessToken: string): Promise<unknown> {
  return request('user', { accessToken })
}

export async function recoverPasswordRequest(email: string): Promise<void> {
  await request('recover', { method: 'POST', body: { email } })
}

export async function updatePasswordRequest(
  password: string,
  accessToken: string,
): Promise<void> {
  await request('user', { method: 'PUT', accessToken, body: { password } })
}

export async function signOutRequest(accessToken: string): Promise<void> {
  await request('logout', { method: 'POST', accessToken })
}
