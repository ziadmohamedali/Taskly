import type {
  AuthSession,
  LoginInput,
  SignUpInput,
  SignUpPayload,
} from './auth.types'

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

export function saveAuthSession(session: unknown, rememberMe: boolean) {
  const expiresAt = rememberMe
    ? Date.now() + REMEMBER_ME_DAYS * 24 * 60 * 60 * 1000
    : 0
  const authSession: AuthSession = { expiresAt, session }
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
  const serialized =
    localStorage.getItem(AUTH_SESSION_KEY) ??
    sessionStorage.getItem(AUTH_SESSION_KEY)

  if (!serialized) return null

  try {
    const authSession = JSON.parse(serialized) as AuthSession
    if (authSession.expiresAt && authSession.expiresAt <= Date.now()) {
      clearAuthSession()
      return null
    }
    return authSession
  } catch {
    clearAuthSession()
    return null
  }
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_SESSION_KEY)
  sessionStorage.removeItem(AUTH_SESSION_KEY)
}

function getEndpointAndApiKey() {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
  const apiKey =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

  if (!supabaseUrl || !apiKey) {
    throw new RegistrationRequestError(
      'Registration is not configured. Please contact support.',
    )
  }

  try {
    const endpoint = new URL('/auth/v1/signup', supabaseUrl)
    if (!['http:', 'https:'].includes(endpoint.protocol)) {
      throw new Error('Unsupported protocol')
    }
    return { endpoint: endpoint.toString(), apiKey }
  } catch {
    throw new RegistrationRequestError(
      'Registration is not configured. Please contact support.',
    )
  }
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
    return 'Too many registration attempts. Please wait a moment and try again.'
  }
  if (status >= 500) {
    return 'The registration service is temporarily unavailable. Please try again later.'
  }
  return "We couldn't create your account. Check your information and try again."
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
  const { endpoint, apiKey } = getEndpointAndApiKey()
  let response: Response

  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: apiKey,
      },
      body: JSON.stringify(createSignUpPayload(input)),
    })
  } catch {
    throw new RegistrationRequestError(
      "We couldn't connect to the registration service. Check your connection and try again.",
    )
  }

  if (response.ok) return

  let body: unknown
  try {
    body = await response.json()
  } catch {
    body = undefined
  }
  throw new RegistrationRequestError(getApiErrorMessage(response.status, body))
}

export function createLoginPayload(input: LoginInput) {
  return {
    email: input.email,
    password: input.password,
  }
}

export async function signIn(
  input: LoginInput,
  rememberMe: boolean,
): Promise<void> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
  const apiKey =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

  if (!supabaseUrl || !apiKey) {
    throw new LoginRequestError(
      'Login is not configured. Please contact support.',
    )
  }

  let endpoint: URL
  try {
    endpoint = new URL('/auth/v1/token', supabaseUrl)
    endpoint.searchParams.set('grant_type', 'password')
    if (!['http:', 'https:'].includes(endpoint.protocol)) {
      throw new Error('Unsupported protocol')
    }
  } catch {
    throw new LoginRequestError(
      'Login is not configured. Please contact support.',
    )
  }

  let response: Response
  try {
    response = await fetch(endpoint.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: apiKey,
      },
      body: JSON.stringify(createLoginPayload(input)),
    })
  } catch {
    throw new LoginRequestError(
      "We couldn't connect to the login service. Check your connection and try again.",
    )
  }

  if (!response.ok) {
    throw new LoginRequestError('Invalid email or password.')
  }

  let session: unknown
  try {
    session = await response.json()
  } catch {
    throw new LoginRequestError(
      'The login service returned an invalid response. Please try again.',
    )
  }
  saveAuthSession(session, rememberMe)
}
