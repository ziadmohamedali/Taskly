import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { captureRecoverySession } from '../services/recovery.service'

interface RecoveryLinkHandlerProps {
  hash: string
}

/** Stores the recovery token, then opens the reset page with a clean URL. */
export function RecoveryLinkHandler({ hash }: RecoveryLinkHandlerProps) {
  const navigate = useNavigate()

  useEffect(() => {
    captureRecoverySession(hash)
    navigate('/reset-password', { replace: true })
  }, [hash, navigate])

  return null
}
