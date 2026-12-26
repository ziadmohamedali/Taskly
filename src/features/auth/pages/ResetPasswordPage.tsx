import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { BackToLoginLink } from '../components/BackToLoginLink'
import { FormAlert } from '../components/FormAlert'
import { ResetPasswordForm } from '../components/ResetPasswordForm'
import { SuccessPanel } from '../components/SuccessPanel'
import { useAuth } from '../hooks/useAuth'
import { useCountdown } from '../hooks/useCountdown'
import { AuthLayout } from '../layouts/AuthLayout'
import {
  clearRecoverySession,
  getRecoveryToken,
  invalidResetLinkMessage,
  isRecoveryTokenAccepted,
} from '../services/recovery.service'

const redirectDelaySeconds = 3

type ResetStatus = 'checking' | 'ready' | 'invalid' | 'success'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const { signOut } = useAuth()
  const { secondsRemaining, start } = useCountdown()
  const [accessToken] = useState(getRecoveryToken)
  const [status, setStatus] = useState<ResetStatus>(
    accessToken ? 'checking' : 'invalid',
  )

  useEffect(() => {
    if (!accessToken) return

    let active = true
    void isRecoveryTokenAccepted(accessToken).then((accepted) => {
      if (!active) return
      if (!accepted) clearRecoverySession()
      setStatus(accepted ? 'ready' : 'invalid')
    })
    return () => {
      active = false
    }
  }, [accessToken])

  useEffect(() => {
    if (status === 'success' && secondsRemaining === 0) {
      navigate('/login', { replace: true })
    }
  }, [navigate, secondsRemaining, status])

  const handleSuccess = () => {
    clearRecoverySession()
    // A session already open in this browser would skip the login page.
    void signOut().catch(() => undefined)
    start(redirectDelaySeconds)
    setStatus('success')
  }

  return (
    <AuthLayout
      cardClassName="mt-6 sm:mt-0 sm:max-w-auth-card-wide lg:mt-16"
      cardHeaderClassName="mb-8 sm:text-left"
      cardPaddingClassName="px-8 py-8 sm:px-12 sm:py-10"
      decorated
      subtitle="Create a new, strong password to secure your workstation access."
      title="Create a New Password"
      titleClassName="text-auth-title sm:mb-4"
    >
      {status === 'checking' && (
        <p className="text-taskly-text-secondary text-sm" role="status">
          Checking your reset link…
        </p>
      )}

      {status === 'invalid' && (
        <div className="space-y-6">
          <FormAlert message={invalidResetLinkMessage} />
          <Link
            className="min-h-auth-control rounded-auth-field from-taskly-primary-strong to-taskly-action hover:from-taskly-action-hover-start hover:to-taskly-action-hover-end focus-visible:outline-taskly-action flex w-full items-center justify-center bg-linear-to-r px-4 text-base font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
            to="/forgot-password"
          >
            Request a new link
          </Link>
          <BackToLoginLink />
        </div>
      )}

      {status === 'ready' && accessToken && (
        <ResetPasswordForm
          accessToken={accessToken}
          onSuccess={handleSuccess}
        />
      )}

      {status === 'success' && (
        <div className="space-y-6">
          <SuccessPanel message="Your password has been updated successfully. You can now log in">
            <span className="text-[#005235]/80 tabular-nums">
              Redirecting to log in in {secondsRemaining}…
            </span>
          </SuccessPanel>
          <BackToLoginLink />
        </div>
      )}
    </AuthLayout>
  )
}
