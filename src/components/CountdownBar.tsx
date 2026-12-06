import { useState } from 'react'
import { formatClock } from '../format.ts'

type CountdownBarProps = {
  total: number
  remaining: number
}

export function CountdownBar({ total, remaining }: CountdownBarProps) {
  const safeTotal = Math.max(total, 1)
  const [elapsed] = useState(() => Math.min(safeTotal, Math.max(0, safeTotal - remaining)))

  return (
    <div className="countdown">
      <div
        className="countdown-track"
        role="meter"
        aria-label="Time remaining"
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-valuenow={Math.max(0, remaining)}
        aria-valuetext={formatClock(remaining)}
      >
        <div
          className="countdown-fill"
          style={{ animationDuration: `${safeTotal}s`, animationDelay: `-${elapsed}s` }}
        />
      </div>
      <span className="countdown-time sky-text">{formatClock(remaining)}</span>
    </div>
  )
}
