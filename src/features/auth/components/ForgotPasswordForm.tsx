import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '../../../components/ui/atoms/Button'
import { FormField } from '../../../components/ui/molecules/FormField'

interface ForgotPasswordFormProps {
  isCoolingDown: boolean
  onRequestReset: () => void
}

export function ForgotPasswordForm({
  isCoolingDown,
  onRequestReset,
}: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onRequestReset()
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <FormField
        id="forgot-password-email"
        label="Email Address"
        inputProps={{
          autoComplete: 'email',
          name: 'email',
          onChange: (event) => setEmail(event.target.value),
          placeholder: 'Enter your email',
          type: 'email',
          value: email,
        }}
      />

      <Button
        className="from-taskly-primary-strong to-taskly-action hover:from-taskly-action-hover-start hover:to-taskly-action-hover-end w-full bg-linear-to-r text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
        disabled={isCoolingDown}
        type="submit"
      >
        Send Reset Link
      </Button>

      <Link
        className="text-taskly-text-muted flex items-center justify-center gap-2 pt-6 text-center text-sm leading-5 font-semibold sm:pt-3"
        to="/login"
      >
        <span aria-hidden="true">←</span>
        Back to log in
      </Link>
    </form>
  )
}
