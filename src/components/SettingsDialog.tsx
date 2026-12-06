import { useEffect, useRef } from 'react'

type SettingsDialogProps = {
  open: boolean
  motionOn: boolean
  muted: boolean
  volume: number
  onMotionToggle: () => void
  onMutedToggle: () => void
  onVolume: (volume: number) => void
  onClose: () => void
}

export function SettingsDialog({
  open,
  motionOn,
  muted,
  volume,
  onMotionToggle,
  onMutedToggle,
  onVolume,
  onClose,
}: SettingsDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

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
    <div className="settings-backdrop" onMouseDown={onClose}>
      <div
        className="settings-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="settings-head">
          <h2 id="settings-title">SETTINGS</h2>
          <button ref={closeRef} type="button" className="pixel-button" onClick={onClose}>
            CLOSE
          </button>
        </div>
        <div className="settings-row">
          <span>SOUND</span>
          <button type="button" className="pixel-button" aria-pressed={!muted} onClick={onMutedToggle}>
            {muted ? 'OFF' : 'ON'}
          </button>
        </div>
        <label className="settings-row">
          <span>VOLUME</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(volume * 100)}
            aria-label="Volume"
            onChange={(event) => onVolume(Number(event.target.value) / 100)}
          />
        </label>
        <div className="settings-row">
          <span>MOTION</span>
          <button
            type="button"
            className="pixel-button"
            aria-pressed={motionOn}
            aria-label={`Motion ${motionOn ? 'on' : 'off'}`}
            onClick={onMotionToggle}
          >
            {motionOn ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>
    </div>
  )
}
