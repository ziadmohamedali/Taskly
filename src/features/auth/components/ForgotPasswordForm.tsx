import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/ui/atoms/Button'
import { FormField } from '../../../components/ui/molecules/FormField'
import { usePasswordResetRequest } from '../hooks/usePasswordResetRequest'
import { forgotPasswordSchema } from '../schemas/auth.schema'
import type { ForgotPasswordValues } from '../types/auth.types'
import { BackToLoginLink } from './BackToLoginLink'
import { FieldError } from './FieldError'
import { FormAlert } from './FormAlert'
import { SuccessPanel } from './SuccessPanel'

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0')
  const seconds = (totalSeconds % 60).toString().padStart(2, '0')
  return `${minutes}:${seconds}`
}

export function ForgotPasswordForm() {
  const {
    canRequest,
    error,
    hasSent,
    isSending,
    resendsLeft,
    secondsRemaining,
    sendResetLink,
  } = usePasswordResetRequest()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
    mode: 'onBlur',
  })

  const isResendBlocked = hasSent && !canRequest
  const resendStatus =
    resendsLeft === 0
      ? 'Resend limit reached'
      : secondsRemaining > 0
        ? `Resend in ${formatCountdown(secondsRemaining)}`
        : 'Resend available'

  return (
    <form
      className="flex flex-col gap-4 sm:gap-6"
      noValidate
      onSubmit={handleSubmit(({ email }) => sendResetLink(email))}
    >
      <FormField
        id="forgot-password-email"
        label="Email Address"
        error={
          <FieldError
            id="forgot-password-email-error"
            message={errors.email?.message}
          />
        }
        inputProps={{
          ...register('email'),
          'aria-describedby': errors.email
            ? 'forgot-password-email-error'
            : undefined,
          'aria-invalid': Boolean(errors.email),
          autoComplete: 'email',
          placeholder: 'Enter your email',
          readOnly: hasSent,
          type: 'email',
        }}
      />

      <FormAlert message={error} />

      {hasSent && (
        <SuccessPanel
          className="sm:order-1"
          message="If an account exists with this email, we’ve sent a password reset link."
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span className="text-[#005235]/80">
              Don&apos;t Receive An Email?
            </span>
            <span className="text-taskly-brand-text tabular-nums">
              {resendStatus}
            </span>
          </div>
          <p className="mt-1 font-medium text-[#005235]/80">
            {resendsLeft} of 3 resend attempts left
          </p>
        </SuccessPanel>
      )}

      <Button
        className={`w-full sm:text-base ${
          isResendBlocked
            ? 'bg-taskly-neutral text-white disabled:cursor-not-allowed disabled:opacity-100'
            : ''
        }`}
        disabled={isSending || isResendBlocked}
        type="submit"
        variant={isResendBlocked ? 'plain' : 'gradient'}
      >
        {isSending ? 'Sending…' : hasSent ? 'Resend' : 'Send Reset Link'}
      </Button>

      <div className="pt-4 sm:order-1 sm:pt-0">
        <BackToLoginLink />
      </div>
    </form>
  )
}
