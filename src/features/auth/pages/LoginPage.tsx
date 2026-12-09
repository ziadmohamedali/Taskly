import { useLocation } from 'react-router'
import { LoginForm } from '../components/LoginForm'
import { AuthLayout } from '../layouts/AuthLayout'

interface LoginPageProps {
  authError?: string
}

export function LoginPage({ authError }: LoginPageProps) {
  const location = useLocation()
  const state =
    typeof location.state === 'object' && location.state !== null
      ? (location.state as Record<string, unknown>)
      : {}
  const notice =
    typeof state.authNotice === 'string' ? state.authNotice : undefined
  const routeError =
    typeof state.authError === 'string' ? state.authError : authError

  return (
    <AuthLayout
      cardClassName="sm:min-h-[586px]"
      subtitle="Please enter your details to access your workspace"
      title="Welcome Back"
    >
      <LoginForm authError={routeError} authNotice={notice} />
    </AuthLayout>
  )
}
