import { LoginForm } from '../components/LoginForm'
import { AuthLayout } from '../layouts/AuthLayout'

interface LoginPageProps {
  authError?: string
}

export function LoginPage({ authError }: LoginPageProps) {
  return (
    <AuthLayout
      cardClassName="sm:min-h-[586px]"
      subtitle="Please enter your details to access your workspace"
      title="Welcome Back"
    >
      <LoginForm authError={authError} />
    </AuthLayout>
  )
}
