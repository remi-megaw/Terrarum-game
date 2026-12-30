import { useEffect, useId, useRef, useState } from 'react'
import { COMPACT_QUERY, useMedia } from '../hooks/useMedia.ts'
import { ICONS } from '../data/sprites.ts'
import type { ThemeName } from '../types.ts'
import { PixelSprite } from './PixelSprite.tsx'

type TopBarProps = {
  score: number
  distance: number
  countriesFound: number
  countriesTotal: number
  muted: boolean
  volume: number
  theme: ThemeName
  onToggleSound: () => void
  onToggleTheme: () => void
  onVolume: (volume: number) => void
  onOpenPassport: () => void
  onOpenPlus: () => void
  onHome: () => void
}

export function TopBar({
  score,
  distance,
  countriesFound,
  countriesTotal,
  muted,
  volume,
  theme,
  onToggleSound,
  onToggleTheme,
  onVolume,
  onOpenPassport,
  onOpenPlus,
  onHome,
}: TopBarProps) {
  const compact = useMedia(COMPACT_QUERY)
  const menuId = useId()
  const menuRef = useRef<HTMLDivElement>(null)
  const [musicOpen, setMusicOpen] = useState(false)

  useEffect(() => {
    if (!musicOpen) return
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMusicOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMusicOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [musicOpen])

  return (
    <header className="topbar">
      <div className="panel brand-panel">
        <h1>
          <button type="button" className="logo-home" onClick={onHome}>
            <PixelSprite sprite={ICONS.logo} scale={compact ? 3 : 4} className="logo-mark" />
            <span className="logo">TERRARUM</span>
          </button>
        </h1>
        <p className="slogan">Think rarer. Travel farther.</p>
      </div>

      <div className="panel stats-panel">
        <div className="stat-row">
          <p className="stat">
            <span className="stat-label">DISTANCE</span>
            <span className="stat-value">{distance.toLocaleString('en-US')} km</span>
          </p>
          <p className="stat">
            <span className="stat-label">SCORE</span>
            <span className="stat-value">{score.toLocaleString('en-US')}</span>
          </p>
          <button type="button" className="stat stat-button" onClick={onOpenPassport}>
            <span className="stat-label">COUNTRIES</span>
            <span className="stat-value" aria-label={`${countriesFound} of ${countriesTotal} countries discovered`}>
              {countriesFound}/{countriesTotal}
            </span>
          </button>
        </div>
        <div className="tool-row">
          <button type="button" className="plus-lock" aria-haspopup="dialog" onClick={onOpenPlus}>
            <span className="plus-lock-title">
              TERRARUM+
              <PixelSprite sprite={ICONS.lock} scale={1} className="plus-lock-icon" />
            </span>
            <span className="plus-lock-soon">JANUARY 3</span>
          </button>
          <div className="music-menu" ref={menuRef}>
            <button
              type="button"
              className="pixel-button icon-button sound-toggle"
              aria-expanded={musicOpen}
              aria-controls={menuId}
              aria-label="Music menu"
              onClick={() => setMusicOpen((open) => !open)}
            >
              {muted ? 'OFF' : 'MUSIC'}
            </button>
            {musicOpen ? (
              <div className="music-panel" id={menuId}>
                <button type="button" className="pixel-button" data-sound="own" onClick={onToggleSound}>
                  {muted ? 'TURN MUSIC ON' : 'TURN MUSIC OFF'}
                </button>
                <label className="volume">
                  <span className="stat-label">SOUND {Math.round(volume * 100)}</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    aria-label="Music volume"
                    aria-valuetext={`${Math.round(volume * 100)} percent`}
                    onChange={(event) => onVolume(Number(event.target.value))}
                  />
                </label>
              </div>
            ) : null}
          </div>
          <button
            type="button"
            className="pixel-button icon-button sound-toggle"
            aria-pressed={theme === 'night'}
            aria-label={theme === 'night' ? 'Switch to day' : 'Switch to night'}
            onClick={onToggleTheme}
          >
            {theme === 'night' ? 'NIGHT' : 'DAY'}
          </button>
        </div>
      </div>
    </header>
  )
}
