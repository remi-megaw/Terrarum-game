import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { CLOUDS } from '../data/sprites.ts'
import type { ThemeName } from '../types.ts'
import { PixelSprite } from './PixelSprite.tsx'

const GUSTS = [
  { top: '16%', delay: '0s', width: '16vw' },
  { top: '28%', delay: '0.12s', width: '22vw' },
  { top: '41%', delay: '0.28s', width: '12vw' },
  { top: '55%', delay: '0.05s', width: '26vw' },
  { top: '67%', delay: '0.2s', width: '14vw' },
  { top: '78%', delay: '0.34s', width: '20vw' },
] as const

const DRIFTERS = [
  { sprite: CLOUDS.wide, top: '8%', duration: '140s', delay: '-20s', rest: '6vw', scale: 5 },
  { sprite: CLOUDS.puff, top: '18%', duration: '110s', delay: '-80s', rest: '48vw', scale: 3 },
  { sprite: CLOUDS.small, top: '30%', duration: '96s', delay: '-12s', rest: '72vw', scale: 4 },
  { sprite: CLOUDS.wide, top: '46%', duration: '160s', delay: '-90s', rest: '22vw', scale: 3 },
  { sprite: CLOUDS.puff, top: '62%', duration: '128s', delay: '-40s', rest: '80vw', scale: 4 },
  { sprite: CLOUDS.small, top: '74%', duration: '150s', delay: '-60s', rest: '14vw', scale: 3 },
  { sprite: CLOUDS.puff, top: '86%', duration: '170s', delay: '-110s', rest: '58vw', scale: 5 },
] as const

const STARS = [
  { top: '6%', left: '12%', delay: '0s', size: 3 },
  { top: '9%', left: '24%', delay: '1.1s', size: 2 },
  { top: '5%', left: '38%', delay: '0.4s', size: 2 },
  { top: '11%', left: '51%', delay: '1.6s', size: 3 },
  { top: '7%', left: '66%', delay: '0.8s', size: 2 },
  { top: '13%', left: '79%', delay: '1.3s', size: 3 },
  { top: '4%', left: '91%', delay: '0.2s', size: 2 },
  { top: '18%', left: '8%', delay: '1.8s', size: 2 },
  { top: '21%', left: '33%', delay: '0.6s', size: 3 },
  { top: '16%', left: '58%', delay: '1.4s', size: 2 },
  { top: '24%', left: '84%', delay: '0.9s', size: 2 },
  { top: '29%', left: '17%', delay: '1.2s', size: 2 },
  { top: '33%', left: '46%', delay: '0.3s', size: 3 },
  { top: '28%', left: '72%', delay: '1.7s', size: 2 },
  { top: '38%', left: '6%', delay: '0.5s', size: 2 },
  { top: '41%', left: '27%', delay: '1.5s', size: 2 },
  { top: '36%', left: '63%', delay: '0.7s', size: 3 },
  { top: '44%', left: '88%', delay: '1.1s', size: 2 },
  { top: '52%', left: '14%', delay: '0.4s', size: 2 },
  { top: '49%', left: '39%', delay: '1.6s', size: 2 },
  { top: '56%', left: '76%', delay: '0.8s', size: 3 },
  { top: '63%', left: '22%', delay: '1.3s', size: 2 },
  { top: '68%', left: '54%', delay: '0.2s', size: 2 },
  { top: '74%', left: '9%', delay: '1.4s', size: 2 },
  { top: '71%', left: '83%', delay: '0.6s', size: 3 },
  { top: '82%', left: '31%', delay: '1.2s', size: 2 },
  { top: '86%', left: '67%', delay: '0.9s', size: 2 },
  { top: '91%', left: '48%', delay: '1.5s', size: 2 },
] as const

const unit = (index: number) => {
  const value = Math.sin(index * 127.1) * 43758.5453
  return value - Math.floor(value)
}

const FIELD = Array.from({ length: 72 }, (_, index) => {
  const x = 2 + unit(index + 90) * 94
  const y = 4 + unit(index + 3) * 90
  return {
    top: `${y}%`,
    left: `${x}%`,
    x,
    y,
    size: unit(index + 17) > 0.7 ? 3 : 2,
    glow: 0.8 + unit(index + 41) * 0.2,
    delay: `${(unit(index + 8) * 2.2).toFixed(2)}s`,
  }
})

type Shot = { id: number; top: string; left: string }

type SkyBackgroundProps = {
  theme: ThemeName
  motion: boolean
  cinematic: boolean
  rush?: number
}

const RUSH_SECONDS = [0.85, 1.05, 1.2, 1.4, 2.5]
const CLOUD_PEAK = [3.3, 5.8, 10, 23, 41]
const SKY_PEAK = [0.28, 0.45, 0.62, 0.82, 1]

function smoothstep(value: number) {
  const t = Math.min(1, Math.max(0, value))
  return t * t * (3 - 2 * t)
}

export function SkyBackground({ theme, motion, rush = 0 }: SkyBackgroundProps) {
  const skyRef = useRef<HTMLDivElement>(null)
  const rushRef = useRef(rush)
  rushRef.current = rush
  const [shot, setShot] = useState<Shot | null>(null)

  useEffect(() => {
    if (!motion) return
    const sky = skyRef.current
    if (!sky) return
    let frame = 0
    let last = performance.now()
    let rate = 1
    let streak = 0
    let stars = 0
    let drift = 0
    let active = false
    let rushStart = 0
    let rushTier = 0
    let seen = 0
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const tier = rushRef.current
      if (tier > 0 && tier !== seen) {
        seen = tier
        active = true
        rushStart = now
        rushTier = tier - 1
      }
      if (tier === 0) seen = 0
      const peakRate = CLOUD_PEAK[rushTier] ?? 3
      const peakStreak = SKY_PEAK[rushTier] ?? 0.3
      const rushSeconds = RUSH_SECONDS[rushTier] ?? 1.2
      const settle = 1.5 + rushTier * 0.4
      let desired = 1
      let desiredStreak = 0
      let desiredStars = 0
      let desiredDrift = 0
      if (active) {
        const elapsed = (now - rushStart) / 1000
        const rise = 0.45
        let envelope = 0
        if (elapsed < rise) envelope = smoothstep(elapsed / rise)
        else if (elapsed < rushSeconds) envelope = 1
        else if (elapsed < rushSeconds + settle) envelope = 1 - smoothstep((elapsed - rushSeconds) / settle)
        else active = false
        desired = 1 + (peakRate - 1) * envelope
        desiredStreak = peakStreak * envelope
        if (rushTier >= 4) {
          desiredStars = envelope
          if (elapsed < rushSeconds) desiredDrift = Math.sin((elapsed / rushSeconds) * Math.PI)
        }
      }
      const follow = Math.min(1, dt * 2.4)
      rate += (desired - rate) * follow
      streak += (desiredStreak - streak) * follow
      stars += (desiredStars - stars) * follow
      drift += (desiredDrift - drift) * Math.min(1, dt * 4)
      if (rate < 1.01 && streak < 0.01 && stars < 0.01 && drift < 0.01 && !active) {
        rate = 1
        streak = 0
        stars = 0
        drift = 0
      }
      for (const node of sky.querySelectorAll<HTMLElement>('.cloud')) {
        for (const animation of node.getAnimations()) animation.playbackRate = Math.max(0.2, rate)
      }
      const gustRate = 1 + (rate - 1) * 0.08
      for (const node of sky.querySelectorAll<HTMLElement>('.gust')) {
        for (const animation of node.getAnimations()) animation.playbackRate = Math.max(0.2, gustRate)
      }
      sky.style.setProperty('--sky-streak', streak.toFixed(3))
      sky.style.setProperty('--sky-stars', stars.toFixed(3))
      sky.style.setProperty('--sky-drift', drift.toFixed(3))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [motion])

  useEffect(() => {
    if (theme !== 'night' || !motion) return
    let timer = 0
    let alive = true
    const launch = () => {
      if (!alive) return
      setShot({
        id: Date.now(),
        top: `${6 + Math.random() * 48}%`,
        left: `${48 + Math.random() * 42}%`,
      })
      timer = window.setTimeout(launch, 6500 + Math.random() * 8000)
    }
    timer = window.setTimeout(launch, 2200)
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [motion, theme])

  return (
    <div ref={skyRef} className="sky" data-theme={theme} data-rush={String(rush)} aria-hidden="true">
      {theme === 'night' ? <img className="moon" src="/moon.png" alt="" /> : <div className="sun" />}
      {theme === 'day' ? <div className="sun-glint" /> : null}
      {theme === 'night'
        ? STARS.map((star) => (
            <span
              key={`${star.top}-${star.left}`}
              className="star"
              style={
                {
                  top: star.top,
                  left: star.left,
                  width: star.size,
                  height: star.size,
                  animationDelay: star.delay,
                  '--x': Number.parseFloat(star.left),
                  '--y': Number.parseFloat(star.top),
                } as CSSProperties
              }
            />
          ))
        : null}
      {theme === 'night' && shot ? (
        <span key={shot.id} className="shooting-star" style={{ top: shot.top, left: shot.left }} />
      ) : null}
      {FIELD.map((star) => (
        <span
          key={`${star.top}-${star.left}`}
          className="field-star"
          style={
            {
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
              '--glow': star.glow,
              '--x': star.x,
              '--y': star.y,
            } as CSSProperties
          }
        />
      ))}
      {GUSTS.map((gust) => (
        <span key={gust.top} className="gust" style={{ top: gust.top, animationDelay: gust.delay, width: gust.width }} />
      ))}
      {DRIFTERS.map((cloud) => (
        <div
          key={`${cloud.top}-${cloud.rest}-${cloud.duration}`}
          className="cloud"
          style={
            {
              top: cloud.top,
              '--duration': cloud.duration,
              '--delay': cloud.delay,
              '--rest': cloud.rest,
            } as CSSProperties
          }
        >
          <PixelSprite sprite={cloud.sprite} scale={cloud.scale} />
        </div>
      ))}
    </div>
  )
}
