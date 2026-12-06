import { useEffect, useState } from 'react'

/** Presentation timer. The daily round will own the real clock later. */
export function useCountdown(totalSeconds: number) {
  const [remaining, setRemaining] = useState(totalSeconds)

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining((value) => (value <= 1 ? totalSeconds : value - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [totalSeconds])

  return remaining
}
