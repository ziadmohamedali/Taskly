import type {
  AuthSession,
  LoginInput,
  SignUpInput,
  SignUpPayload,
  SupabaseSession,
} from '../types/auth.types'
import {
  getSupabaseConfig,
  type SupabaseConfig,
} from '../../../lib/supabaseConfig'

export class RegistrationRequestError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RegistrationRequestError'
  }
}

export class LoginRequestError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LoginRequestError'
  }
}

export const AUTH_SESSION_KEY = 'taskly.auth-session'
export const REMEMBER_ME_DAYS = 30

interface StoredAuthSession {
  authSession: AuthSession
  rememberMe: boolean
}

function getAuthEndpoint(config: SupabaseConfig, path: string): URL {
  return new URL(`/auth/v1/${path}`, config.url)
}

function getSessionExpiration(session: SupabaseSession): number {
  if (typeof session.expires_at === 'number') return session.expires_at
  if (typeof session.expires_in === 'number') {
    return Math.floor(Date.now() / 1000) + session.expires_in
  }
  return 0
}

function isSupabaseSession(value: unknown): value is SupabaseSession {
  if (typeof value !== 'object' || value === null) return false
  const session = value as Record<string, unknown>
  return (
    typeof session.access_token === 'string' &&
    session.access_token.length > 0 &&
    typeof session.refresh_token === 'string' &&
    session.refresh_token.length > 0
  )
}

function readStoredAuthSession(): StoredAuthSession | null {
  const localValue = localStorage.getItem(AUTH_SESSION_KEY)
  const sessionValue = sessionStorage.getItem(AUTH_SESSION_KEY)
  const serialized = localValue ?? sessionValue
  if (!serialized) return null

  try {
    const storedValue: unknown = JSON.parse(serialized)
    if (typeof storedValue !== 'object' || storedValue === null) {
      clearAuthSession()
      return null
    }

    const stored = storedValue as Partial<AuthSession>
    if (!isSupabaseSession(stored.session)) {
      clearAuthSession()
      return null
    }
    if (stored.expiresAt && stored.expiresAt <= Date.now()) {
      clearAuthSession()
      return null
    }

    return {
      authSession: {
        expiresAt: typeof stored.expiresAt === 'number' ? stored.expiresAt : 0,
        session: {
          ...stored.session,
          // Old saved sessions may have expires_in but no absolute expiration.
          expires_at:
            typeof stored.session.expires_at === 'number'
              ? stored.session.expires_at
              : 0,
        },
      },
      rememberMe: localValue !== null,
    }
  } catch {
    clearAuthSession()
    return null
  }
}

export function saveAuthSession(
  session: SupabaseSession,
  rememberMe: boolean,
  rememberMeExpiresAt?: number,
) {
  const expiresAt =
    rememberMeExpiresAt ??
    (rememberMe ? Date.now() + REMEMBER_ME_DAYS * 24 * 60 * 60 * 1000 : 0)
  const normalizedSession = {
    ...session,
    expires_at: getSessionExpiration(session),
  }
  const authSession: AuthSession = {
    expiresAt,
    session: normalizedSession,
  }
  const serialized = JSON.stringify(authSession)

  if (rememberMe) {
    localStorage.setItem(AUTH_SESSION_KEY, serialized)
    sessionStorage.removeItem(AUTH_SESSION_KEY)
  } else {
    sessionStorage.setItem(AUTH_SESSION_KEY, serialized)
    localStorage.removeItem(AUTH_SESSION_KEY)
  }
}

export function getAuthSession(): AuthSession | null {
  return readStoredAuthSession()?.authSession ?? null
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_SESSION_KEY)
  sessionStorage.removeItem(AUTH_SESSION_KEY)
}

function getApiErrorMessage(status: number, body: unknown): string {
  const response =
    typeof body === 'object' && body !== null
      ? (body as Record<string, unknown>)
      : undefined
  const message =
    typeof response?.message === 'string'
      ? response.message
      : typeof response?.msg === 'string'
        ? response.msg
        : typeof response?.error_description === 'string'
          ? response.error_description
          : typeof response?.error === 'string'
            ? response.error
            : ''

  if (/already registered|already exists/i.test(message)) {
    return 'An account with this email already exists. Log in or use another email.'
  }
  if (/signups? (are )?disabled|signups? not allowed/i.test(message)) {
    return 'New account registration is currently unavailable. Please contact support.'
  }
  if (/password/i.test(message)) {
    return 'The password was not accepted. Review the password requirements and try again.'
  }
  if (status === 429) {
    return 'Too many attempts. Please wait a moment and try again.'
  }
  if (status >= 500) {
    return 'The authentication service is temporarily unavailable. Please try again later.'
  }
  return (
    message || 'Authentication failed. Please check your details and try again.'
  )
}

async function readResponseBody(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return undefined
  }
}

export function createSignUpPayload(input: SignUpInput): SignUpPayload {
  const data: SignUpPayload['data'] = { name: input.name }
  const jobTitle = input.jobTitle.trim()
  if (jobTitle) data.job_title = jobTitle

  return {
    email: input.email,
    password: input.password,
    data,
  }
}

export async function signUp(input: SignUpInput): Promise<void> {
  const config = getSupabaseConfig()
  if (!config) {
    throw new RegistrationRequestError(
      'Registration is not configured. Please contact support.',
    )
  }

  let response: Response
  try {
    response = await fetch(getAuthEndpoint(config, 'signup'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: config.apiKey,
      },
      body: JSON.stringify(createSignUpPayload(input)),
    })
  } catch {
    throw new RegistrationRequestError(
      "We couldn't connect to the registration service. Check your connection and try again.",
    )
  }

  if (!response.ok) {
    throw new RegistrationRequestError(
      getApiErrorMessage(response.status, await readResponseBody(response)),
    )
  }
}

export function createLoginPayload(input: LoginInput) {
  return {
    email: input.email,
    password: input.password,
  }
}

async function requestSession(
  endpoint: URL,
  apiKey: string,
  body: object,
): Promise<Response> {
  return fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: apiKey,
    },
    body: JSON.stringify(body),
  })
}

export async function signIn(
  input: LoginInput,
  rememberMe: boolean,
): Promise<void> {
  const config = getSupabaseConfig()
  if (!config) {
    throw new LoginRequestError(
      'Login is not configured. Please contact support.',
    )
  }

  const endpoint = getAuthEndpoint(config, 'token')
  endpoint.searchParams.set('grant_type', 'password')

  let response: Response
  try {
    response = await requestSession(
      endpoint,
      config.apiKey,
      createLoginPayload(input),
    )
  } catch {
    throw new LoginRequestError(
      "We couldn't connect to the login service. Check your connection and try again.",
    )
  }

  if (!response.ok) {
    throw new LoginRequestError(
      response.status === 400 || response.status === 401
        ? 'Invalid email or password.'
        : getApiErrorMessage(response.status, await readResponseBody(response)),
    )
  }

  const session: unknown = await readResponseBody(response)
  if (!isSupabaseSession(session)) {
    throw new LoginRequestError(
      'The login service returned an invalid response. Please try again.',
    )
  }
  saveAuthSession(session, rememberMe)
}

async function refreshAuthSession(
  stored: StoredAuthSession,
): Promise<AuthSession | null> {
  const session = stored.authSession.session
  const expiresAt = getSessionExpiration(session)
  if (expiresAt > Math.floor(Date.now() / 1000) + 60) {
    return stored.authSession
  }

  const config = getSupabaseConfig()
  if (!config) {
    clearAuthSession()
    throw new LoginRequestError(
      'Login is not configured. Please contact support.',
    )
  }

  const endpoint = getAuthEndpoint(config, 'token')
  endpoint.searchParams.set('grant_type', 'refresh_token')

  let response: Response
  try {
    response = await requestSession(endpoint, config.apiKey, {
      refresh_token: session.refresh_token,
    })
  } catch {
    if (expiresAt <= Math.floor(Date.now() / 1000)) {
      throw new LoginRequestError(
        "Your session expired and couldn't be refreshed. Please log in again.",
      )
    }
    return stored.authSession
  }

  if (!response.ok) {
    if (response.status === 400 || response.status === 401) {
      clearAuthSession()
      throw new LoginRequestError('Your session expired. Please log in again.')
    }
    if (expiresAt > Math.floor(Date.now() / 1000)) {
      return stored.authSession
    }
    clearAuthSession()
    throw new LoginRequestError(
      "Your session expired and couldn't be refreshed. Please log in again.",
    )
  }

  const refreshedSession: unknown = await readResponseBody(response)
  if (!isSupabaseSession(refreshedSession)) {
    clearAuthSession()
    throw new LoginRequestError(
      'Your session could not be refreshed. Please log in again.',
    )
  }
  saveAuthSession(
    refreshedSession,
    stored.rememberMe,
    stored.authSession.expiresAt,
  )
  return getAuthSession()
}

async function restoreAuthSessionFromStorage(): Promise<AuthSession | null> {
  const stored = readStoredAuthSession()
  if (!stored) return null

  try {
    return await refreshAuthSession(stored)
  } catch (error) {
    clearAuthSession()
    throw error
  }
}

let restoreInProgress: Promise<AuthSession | null> | null = null

export function restoreAuthSession(): Promise<AuthSession | null> {
  if (!restoreInProgress) {
    restoreInProgress = restoreAuthSessionFromStorage().finally(() => {
      restoreInProgress = null
    })
  }
  return restoreInProgress
}
