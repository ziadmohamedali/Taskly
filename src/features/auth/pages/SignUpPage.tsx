import { SignUpForm } from '../components/SignUpForm'
import { AuthLayout } from '../layouts/AuthLayout'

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
