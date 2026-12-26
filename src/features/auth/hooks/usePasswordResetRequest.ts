import { useRef, useState } from 'react'
import {
  RecoveryRequestError,
  requestPasswordReset,
} from '../services/recovery.service'
import { useCountdown } from './useCountdown'

const resendCooldownSeconds = 5 * 60
const maxResendAttempts = 3

export function usePasswordResetRequest() {
  const { secondsRemaining, start } = useCountdown()
  const [successfulRequests, setSuccessfulRequests] = useState(0)
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)
  const requestInFlight = useRef(false)

  const hasSent = successfulRequests > 0
  const resendsLeft = hasSent
    ? maxResendAttempts - (successfulRequests - 1)
    : maxResendAttempts
  const canRequest = secondsRemaining === 0 && resendsLeft > 0

  const sendResetLink = async (email: string) => {
    if (requestInFlight.current || !canRequest) return

    requestInFlight.current = true
    setIsSending(true)
    setError('')
    try {
      await requestPasswordReset(email)
      setSuccessfulRequests((count) => count + 1)
      start(resendCooldownSeconds)
    } catch (requestError) {
      setError(
        requestError instanceof RecoveryRequestError
          ? requestError.message
          : "We couldn't send the reset link. Please try again.",
      )
    } finally {
      requestInFlight.current = false
      setIsSending(false)
    }
  }

  return {
    canRequest,
    error,
    hasSent,
    isSending,
    resendsLeft,
    secondsRemaining,
    sendResetLink,
  }
}
