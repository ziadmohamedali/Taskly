import { AuthLayout } from '../components/AuthLayout'
import { LoginForm } from '../components/LoginForm'

export function LoginPage() {
  return (
    <AuthLayout
      subtitle="Please enter your details to access your workspace"
      title="Welcome Back"
    >
      <LoginForm />
    </AuthLayout>
  )
}
