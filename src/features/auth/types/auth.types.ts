export interface RegistrationValues {
  name: string
  email: string
  jobTitle: string
  password: string
  confirmPassword: string
}

export interface SignUpInput {
  email: string
  password: string
  name: string
  jobTitle: string
}

export interface SignUpPayload {
  email: string
  password: string
  data: {
    name: string
    job_title?: string
  }
}

export interface LoginValues {
  email: string
  password: string
  rememberMe: boolean
}

export interface LoginInput {
  email: string
  password: string
}

export interface ForgotPasswordValues {
  email: string
}

export interface ResetPasswordValues {
  password: string
  confirmPassword: string
}

export interface SupabaseSession {
  access_token: string
  refresh_token: string
  expires_in?: number
  expires_at?: number
  token_type?: string
  user?: SupabaseUser
}

export interface SupabaseUser {
  id: string
  email?: string | null
  user_metadata?: Record<string, unknown> | null
}

export interface AuthenticatedUser {
  id: string
  email: string
  name: string | null
  jobTitle: string | null
}

export interface AuthSession {
  expiresAt: number
  session: SupabaseSession
}
