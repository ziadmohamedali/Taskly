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

export interface AuthSession {
  expiresAt: number
  session: unknown
}
