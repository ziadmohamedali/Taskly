import { ForgotPasswordForm } from '../components/ForgotPasswordForm'
import { AuthLayout } from '../layouts/AuthLayout'

export function ForgotPasswordPage() {
  return (
    <AuthLayout
      cardClassName="mt-[35px] sm:mt-0 sm:max-w-md lg:mt-[49px]"
      cardHeaderClassName="mb-8 sm:text-left"
      cardPaddingClassName="px-8 py-8 sm:px-10 sm:py-10"
      decorated
      subtitle="No worries, we'll send you reset instructions."
      title="Forgot password?"
    >
      <ForgotPasswordForm />
    </AuthLayout>
  )
}
