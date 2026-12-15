import type { CSSProperties } from 'react'
import { PERFECT_CHAPTER, voyageBand, voyageDensity, voyageStanding } from '../game/scoring.ts'

const WIDTH = 700
const HEIGHT = 196
const LEFT = 22
const RIGHT = 678
const BASELINE = 124
const CURVE_HEIGHT = 90

function xFor(score: number) {
  const place = Math.min(PERFECT_CHAPTER, Math.max(0, score)) / PERFECT_CHAPTER
  return LEFT + place * (RIGHT - LEFT)
}

function curvePath() {
  const steps = 140
  let path = ''
  for (let step = 0; step <= steps; step += 1) {
    const score = (PERFECT_CHAPTER * step) / steps
    const x = xFor(score)
    const y = BASELINE - voyageDensity(score) * CURVE_HEIGHT
    path += `${step === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)} `
  }
  return path.trim()
}

const CURVE = curvePath()
const TICKS = [0, 100, 200, 300, 400, 500, 600, 700]

export function ScoreCurve({
  heading,
  score,
  practice,
}: {
  heading: string
  score: number
  practice: boolean
}) {
  const standing = voyageStanding(score)
  const band = voyageBand(score)
  const x = xFor(score)
  const y = BASELINE - voyageDensity(score) * CURVE_HEIGHT
  const labelX = Math.min(RIGHT - 18, Math.max(LEFT + 18, x))

  return (
    <figure className="score-graph" style={{ '--band': band.swatch } as CSSProperties}>
      <header className="score-heading">
        <p>{heading}</p>
        <p className="journey-score-value" style={{ color: band.swatch }}>
          Score {score}/{PERFECT_CHAPTER}
        </p>
      </header>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Score ${score} out of ${PERFECT_CHAPTER}. Better than ${standing}% of today's players.`}
      >
        <path className="score-curve" d={CURVE} />
        <line className="score-mark" x1={x} y1={y} x2={x} y2={BASELINE + 6} />
        <circle className="score-mark" cx={x} cy={y} r="6" />
        {TICKS.map((tick) => (
          <text key={tick} className="score-tick" x={xFor(tick)} y={BASELINE + 24} textAnchor="middle">
            {tick}
          </text>
        ))}
        <text className="score-you" x={labelX} y={BASELINE + 46} textAnchor="middle">
          YOU
        </text>
      </svg>
      <figcaption>
        <p className="score-standing">Better than {standing}% of today's players</p>
        {practice ? <p className="score-note">Not counted toward the leaderboard.</p> : null}
      </figcaption>
    </figure>
  )
}
