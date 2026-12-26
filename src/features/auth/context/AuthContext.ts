import { createContext } from 'react'
import type {
  AuthSession,
  AuthenticatedUser,
  LoginInput,
} from '../types/auth.types'

export interface AuthContextValue {
  session: AuthSession | null
  user: AuthenticatedUser | null
  isLoading: boolean
  authError: string
  profileError: string
  expireSession: () => void
  signIn: (input: LoginInput, rememberMe: boolean) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
)
