import { useCallback, useEffect, useState } from 'react'

/** Counts down against a fixed end time, so a throttled tab cannot make it drift. */
export function useCountdown() {
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [secondsRemaining, setSecondsRemaining] = useState(0)

  useEffect(() => {
    if (endsAt === null) return

    const intervalId = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setSecondsRemaining(remaining)
      if (remaining === 0) window.clearInterval(intervalId)
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [endsAt])

  const start = useCallback((seconds: number) => {
    setSecondsRemaining(seconds)
    setEndsAt(Date.now() + seconds * 1000)
  }, [])

  return { secondsRemaining, start }
}
