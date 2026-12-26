import {
  getCurrentUserRequest,
  recoverPasswordRequest,
  SupabaseApiError,
  updatePasswordRequest,
} from '../api/auth.api'

export class RecoveryRequestError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RecoveryRequestError'
  }
}

interface RecoverySession {
  accessToken: string
  /** Unix seconds; 0 when the link did not include an expiration. */
  expiresAt: number
}

// Kept apart from the login session so opening a recovery link never signs the
// user in or replaces a session that is being restored.
const RECOVERY_SESSION_KEY = 'taskly.recovery-session'

export const invalidResetLinkMessage = 'Invalid or expired reset link.'

function parseHash(hash: string): URLSearchParams {
  return new URLSearchParams(hash.replace(/^#/, ''))
}

/** Matches recovery links and the error Supabase returns for a used/expired link. */
export function isRecoveryHash(hash: string): boolean {
  const params = parseHash(hash)
  return (
    params.get('type') === 'recovery' ||
    params.get('error_code') === 'otp_expired'
  )
}

/** Moves the token out of the URL and into this tab's storage, so it survives a refresh. */
export function captureRecoverySession(hash: string): void {
  clearRecoverySession()

  const params = parseHash(hash)
  const accessToken = params.get('access_token')
  if (params.get('type') !== 'recovery' || !accessToken) return

  const now = Math.floor(Date.now() / 1000)
  const expiresIn = Number(params.get('expires_in'))
  const expiresAt =
    Number(params.get('expires_at')) || (expiresIn ? now + expiresIn : 0)
  const session: RecoverySession = { accessToken, expiresAt }
  sessionStorage.setItem(RECOVERY_SESSION_KEY, JSON.stringify(session))
}

export function clearRecoverySession(): void {
  sessionStorage.removeItem(RECOVERY_SESSION_KEY)
}

export function getRecoveryToken(): string | null {
  const serialized = sessionStorage.getItem(RECOVERY_SESSION_KEY)
  if (!serialized) return null

  try {
    const { accessToken, expiresAt } = JSON.parse(
      serialized,
    ) as Partial<RecoverySession>
    const isExpired = Boolean(expiresAt && expiresAt <= Date.now() / 1000)
    if (typeof accessToken === 'string' && accessToken && !isExpired) {
      return accessToken
    }
  } catch {
    // Fall through and discard the unreadable value.
  }

  clearRecoverySession()
  return null
}

function isRejectedToken(error: unknown): boolean {
  return (
    error instanceof SupabaseApiError &&
    (error.status === 401 || error.status === 403)
  )
}

/** Only a token the server rejects is invalid; a network failure must not discard it. */
export async function isRecoveryTokenAccepted(
  accessToken: string,
): Promise<boolean> {
  try {
    await getCurrentUserRequest(accessToken)
    return true
  } catch (error) {
    return !isRejectedToken(error)
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  try {
    await recoverPasswordRequest(email)
  } catch (error) {
    if (!(error instanceof SupabaseApiError)) {
      throw new RecoveryRequestError(
        "We couldn't send the reset link. Please try again.",
      )
    }
    if (error.kind === 'configuration') {
      throw new RecoveryRequestError(
        'Password reset is not configured. Please contact support.',
      )
    }
    if (error.kind === 'network') {
      throw new RecoveryRequestError(
        "We couldn't connect to the server. Check your connection and try again.",
      )
    }
    if (error.status === 429) {
      // Supabase returns this per-address cooldown only for registered emails.
      // A link was already sent moments ago, so report the same generic success.
      if (/only request this after/i.test(error.message)) return
      throw new RecoveryRequestError(
        'Too many reset requests right now. Please wait a few minutes and try again.',
      )
    }
    throw new RecoveryRequestError(
      "We couldn't send the reset link. Please try again later.",
    )
  }
}

export async function updatePassword(
  password: string,
  accessToken: string,
): Promise<void> {
  try {
    await updatePasswordRequest(password, accessToken)
  } catch (error) {
    if (!(error instanceof SupabaseApiError)) {
      throw new RecoveryRequestError(
        "We couldn't update your password. Please try again.",
      )
    }
    if (error.kind === 'configuration') {
      throw new RecoveryRequestError(
        'Password reset is not configured. Please contact support.',
      )
    }
    if (error.kind === 'network') {
      throw new RecoveryRequestError(
        "We couldn't connect to the server. Check your connection and try again.",
      )
    }
    if (isRejectedToken(error)) {
      throw new RecoveryRequestError(
        `${invalidResetLinkMessage} Request a new link to continue.`,
      )
    }
    if (/different from the old/i.test(error.message)) {
      throw new RecoveryRequestError(
        'Your new password must be different from your current password.',
      )
    }
    if (error.status === 422) {
      throw new RecoveryRequestError(
        'The password was not accepted. Review the password requirements and try again.',
      )
    }
    if (error.status === 429) {
      throw new RecoveryRequestError(
        'Too many attempts. Please wait a moment and try again.',
      )
    }
    throw new RecoveryRequestError(
      "We couldn't update your password right now. Please try again.",
    )
  }
}
