import { AuthLayout } from '../components/AuthLayout'
import { SignUpForm } from '../components/SignUpForm'

export function SignUpPage() {
  return (
    <AuthLayout
      subtitle="Join the editorial approach to task management."
      title="Create your workspace"
    >
      <SignUpForm />
    </AuthLayout>
  )
}
