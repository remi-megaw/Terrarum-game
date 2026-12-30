import { useEffect, useRef, useState } from 'react'
import { ICONS } from '../data/sprites.ts'
import { PixelSprite } from './PixelSprite.tsx'

const MARKS = [ICONS.plusHouse, ICONS.plusFlag, ICONS.plusPyramid, ICONS.plusTree, ICONS.plusTemple]

const HIDE_KEY = 'terrarum-plus-teaser-hidden'

export function plusTeaserHidden() {
  try {
    return localStorage.getItem(HIDE_KEY) === 'yes'
  } catch {
    return false
  }
}

function writePlusTeaserHidden(hidden: boolean) {
  try {
    if (hidden) localStorage.setItem(HIDE_KEY, 'yes')
    else localStorage.removeItem(HIDE_KEY)
  } catch {
    /* The choice stays for this visit only. */
  }
}

type PlusComingSoonProps = {
  open: boolean
  onClose: () => void
}

export function PlusComingSoon({ open, onClose }: PlusComingSoonProps) {
  const [hideAgain, setHideAgain] = useState(plusTeaserHidden)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="plus-soon-backdrop" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        className="plus-soon-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="plus-soon-title"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button type="button" className="plus-soon-close" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <h2 id="plus-soon-title">TERRARUM+</h2>
        <p className="plus-soon-kicker">A world worth discovering.</p>
        <div className="plus-soon-marks" aria-hidden="true">
          {MARKS.map((sprite, index) => (
            <PixelSprite key={index} sprite={sprite} scale={2} />
          ))}
        </div>
        <p className="plus-soon-copy">New prompts. New discoveries. A whole new passport.</p>
        <p className="plus-soon-note">Your journey is about to get bigger.</p>
        <p className="plus-soon-lock">
          <span className="plus-soon-release">
            <span className="plus-soon-available">AVAILABLE TO PLAY</span>
            <span className="plus-soon-date" data-text="JANUARY 3, 2027">
              JANUARY 3, 2027
            </span>
          </span>
        </p>
        <label className="plus-soon-hide">
          <input
            type="checkbox"
            checked={hideAgain}
            onChange={(event) => {
              const hidden = event.target.checked
              setHideAgain(hidden)
              writePlusTeaserHidden(hidden)
            }}
          />
          <span>Don't show again</span>
        </label>
      </div>
    </div>
  )
}
