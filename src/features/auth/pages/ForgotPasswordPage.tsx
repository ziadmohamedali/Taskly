import { useEffect, useState } from 'react'
import { ForgotPasswordForm } from '../components/ForgotPasswordForm'
import { AuthLayout } from '../layouts/AuthLayout'

const resendCooldownSeconds = 5 * 60

export function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false)
  const [resendAt, setResendAt] = useState<number | null>(null)
  const [secondsRemaining, setSecondsRemaining] = useState(0)

  useEffect(() => {
    if (resendAt === null) return

    const updateCountdown = () => {
      const remaining = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000))
      setSecondsRemaining(remaining)
      if (remaining === 0) window.clearInterval(intervalId)
    }

    const intervalId = window.setInterval(updateCountdown, 1000)
    updateCountdown()
    return () => window.clearInterval(intervalId)
  }, [resendAt])

  const handleRequestReset = () => {
    setSubmitted(true)
    setSecondsRemaining(resendCooldownSeconds)
    setResendAt(Date.now() + resendCooldownSeconds * 1000)
  }

  const minutes = Math.floor(secondsRemaining / 60)
    .toString()
    .padStart(2, '0')
  const seconds = (secondsRemaining % 60).toString().padStart(2, '0')

  return (
    <AuthLayout
      cardClassName="mt-[35px] min-h-[375px] sm:mt-0 sm:min-h-[366.75px] sm:max-w-[448px] sm:border sm:border-[#C3C6D6]/30 lg:mt-[49px]"
      cardPaddingClassName="px-8 py-8 sm:px-10 sm:py-10"
      cardHeaderClassName="mb-8"
      afterCard={
        submitted ? (
          <section
            aria-label="Password reset request status"
            className="mt-6 min-h-[113px] w-full max-w-[342px] rounded-[4px] bg-[#82F9BE]/30 p-4 backdrop-blur-[12px] sm:max-w-[448px]"
          >
            <div className="flex items-start gap-3">
              <svg
                aria-hidden="true"
                className="size-5 shrink-0 text-[#005235]"
                fill="none"
                viewBox="0 0 16 16"
              >
                <circle cx="8" cy="8" r="7" fill="currentColor" />
                <path
                  d="m4.5 8 2.2 2.2 4.8-4.8"
                  stroke="white"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </svg>
              <p
                className="min-h-[39px] w-full max-w-[265.36px] text-xs leading-[18px] font-medium tracking-normal text-[#005235]"
                role="status"
              >
                If an account exists with this email, we&apos;ve sent
                <br />a password reset link.
              </p>
            </div>
            <div className="mt-3 flex min-h-[30px] items-center justify-between gap-3 border-t border-[#005235]/10 pt-3 text-[11px] leading-4 font-bold">
              <span className="text-[#005235]/60">
                Didn&apos;t receive email?
              </span>
              <span aria-live="off" className="text-taskly-brand-text shrink-0">
                {secondsRemaining > 0
                  ? `Resend in ${minutes}:${seconds}`
                  : 'Resend now'}
              </span>
            </div>
          </section>
        ) : null
      }
      subtitle="No worries, we'll send you reset instructions."
      title="Forgot password?"
    >
      <ForgotPasswordForm
        isCoolingDown={secondsRemaining > 0}
        onRequestReset={handleRequestReset}
      />
    </AuthLayout>
  )
}
