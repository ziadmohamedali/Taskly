import {
  getCurrentUserRequest,
  refreshSessionRequest,
  signInRequest,
  signOutRequest,
  signUpRequest,
  SupabaseApiError,
} from '../api/auth.api'
import type {
  AuthSession,
  LoginInput,
  SignUpInput,
  SignUpPayload,
  SupabaseSession,
  SupabaseUser,
} from '../types/auth.types'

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isSupabaseSession(value: unknown): value is SupabaseSession {
  if (!isRecord(value)) return false
  return (
    typeof value.access_token === 'string' &&
    value.access_token.length > 0 &&
    typeof value.refresh_token === 'string' &&
    value.refresh_token.length > 0
  )
}

function getSessionExpiration(session: SupabaseSession): number {
  if (typeof session.expires_at === 'number') return session.expires_at
  if (typeof session.expires_in === 'number') {
    return Math.floor(Date.now() / 1000) + session.expires_in
  }
  return 0
}

export function clearAuthSession(): void {
  localStorage.removeItem(AUTH_SESSION_KEY)
  sessionStorage.removeItem(AUTH_SESSION_KEY)
}

function readStoredAuthSession(): StoredAuthSession | null {
  const localValue = localStorage.getItem(AUTH_SESSION_KEY)
  const sessionValue = sessionStorage.getItem(AUTH_SESSION_KEY)
  const serialized = localValue ?? sessionValue
  if (!serialized) return null

  try {
    const storedValue: unknown = JSON.parse(serialized)
    if (!isRecord(storedValue) || !isRecord(storedValue.session)) {
      clearAuthSession()
      return null
    }

    const stored = storedValue as Partial<AuthSession>
    if (!isSupabaseSession(stored.session)) {
      clearAuthSession()
      return null
    }
    if (
      typeof stored.expiresAt === 'number' &&
      stored.expiresAt > 0 &&
      stored.expiresAt <= Date.now()
    ) {
      clearAuthSession()
      return null
    }

    return {
      authSession: {
        expiresAt: typeof stored.expiresAt === 'number' ? stored.expiresAt : 0,
        session: {
          ...stored.session,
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
): AuthSession {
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

  return authSession
}

export function getAuthSession(): AuthSession | null {
  return readStoredAuthSession()?.authSession ?? null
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

function getRegistrationError(error: unknown): RegistrationRequestError {
  if (!(error instanceof SupabaseApiError)) {
    return new RegistrationRequestError(
      "We couldn't create your account. Please try again.",
    )
  }
  if (error.kind === 'configuration') {
    return new RegistrationRequestError(
      'Registration is not configured. Please contact support.',
    )
  }
  if (error.status === 0) {
    return new RegistrationRequestError(
      "We couldn't connect to the registration service. Check your connection and try again.",
    )
  }
  if (/already registered|already exists/i.test(error.message)) {
    return new RegistrationRequestError(
      'An account with this email already exists. Log in or use another email.',
    )
  }
  if (/signups? (are )?disabled|signups? not allowed/i.test(error.message)) {
    return new RegistrationRequestError(
      'New account registration is currently unavailable. Please contact support.',
    )
  }
  if (/password/i.test(error.message)) {
    return new RegistrationRequestError(
      'The password was not accepted. Review the password requirements and try again.',
    )
  }
  if (error.status === 429) {
    return new RegistrationRequestError(
      'Too many attempts. Please wait a moment and try again.',
    )
  }
  if (error.status >= 500) {
    return new RegistrationRequestError(
      'The authentication service is temporarily unavailable. Please try again later.',
    )
  }
  return new RegistrationRequestError(
    'Registration failed. Please check your details and try again.',
  )
}

export async function signUp(input: SignUpInput): Promise<void> {
  try {
    await signUpRequest(createSignUpPayload(input))
  } catch (error) {
    throw getRegistrationError(error)
  }
}

function getLoginError(error: unknown): LoginRequestError {
  if (error instanceof SupabaseApiError) {
    if (error.kind === 'configuration') {
      return new LoginRequestError(
        'Login is not configured. Please contact support.',
      )
    }
    if (error.status === 400 || error.status === 401) {
      return new LoginRequestError('Invalid email or password.')
    }
    if (error.status === 0) {
      return new LoginRequestError(
        "We couldn't connect to the login service. Check your connection and try again.",
      )
    }
    if (error.status === 429) {
      return new LoginRequestError(
        'Too many attempts. Please wait a moment and try again.',
      )
    }
    if (error.status >= 500) {
      return new LoginRequestError(
        'The authentication service is temporarily unavailable. Please try again later.',
      )
    }
  }
  return new LoginRequestError('Login failed. Please try again.')
}

export function createLoginPayload(input: LoginInput): LoginInput {
  return { email: input.email, password: input.password }
}

export async function signIn(
  input: LoginInput,
  rememberMe: boolean,
): Promise<AuthSession> {
  let response: unknown
  try {
    response = await signInRequest(createLoginPayload(input))
  } catch (error) {
    throw getLoginError(error)
  }

  if (!isSupabaseSession(response)) {
    throw new LoginRequestError(
      'The login service returned an invalid response. Please try again.',
    )
  }

  try {
    return saveAuthSession(response, rememberMe)
  } catch {
    clearAuthSession()
    throw new LoginRequestError(
      'Your session could not be saved in this browser. Check your browser storage settings and try again.',
    )
  }
}

export async function getCurrentUser(
  accessToken: string,
): Promise<SupabaseUser> {
  const response = await getCurrentUserRequest(accessToken)
  if (!isRecord(response) || typeof response.id !== 'string') {
    throw new LoginRequestError(
      'The authentication service returned an invalid user profile.',
    )
  }

  const metadata = isRecord(response.user_metadata)
    ? response.user_metadata
    : null
  return {
    id: response.id,
    email: typeof response.email === 'string' ? response.email : null,
    user_metadata: metadata,
  }
}

async function refreshStoredAuthSession(
  stored: StoredAuthSession,
): Promise<AuthSession | null> {
  const session = stored.authSession.session
  const expiresAt = getSessionExpiration(session)
  const now = Math.floor(Date.now() / 1000)
  if (expiresAt > now + 60) return stored.authSession

  let response: unknown
  try {
    response = await refreshSessionRequest(session.refresh_token)
  } catch (error) {
    if (
      error instanceof SupabaseApiError &&
      (error.status === 400 || error.status === 401)
    ) {
      clearAuthSession()
      throw new LoginRequestError('Your session expired. Please log in again.')
    }
    if (expiresAt > now) return stored.authSession
    clearAuthSession()
    throw new LoginRequestError(
      "Your session expired and couldn't be refreshed. Please log in again.",
    )
  }

  if (!isSupabaseSession(response)) {
    clearAuthSession()
    throw new LoginRequestError(
      'Your session could not be refreshed. Please log in again.',
    )
  }

  return saveAuthSession(
    response,
    stored.rememberMe,
    stored.authSession.expiresAt,
  )
}

async function restoreAuthSessionFromStorage(): Promise<AuthSession | null> {
  const stored = readStoredAuthSession()
  if (!stored) return null

  try {
    return await refreshStoredAuthSession(stored)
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

export async function signOut(): Promise<void> {
  const session = getAuthSession()
  if (!session) {
    clearAuthSession()
    return
  }

  try {
    await signOutRequest(session.session.access_token)
  } catch {
    throw new LoginRequestError(
      'The server could not confirm logout. Your local session has been cleared.',
    )
  } finally {
    clearAuthSession()
  }
}
