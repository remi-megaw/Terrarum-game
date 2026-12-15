export type RarityId = 'tourist' | 'explorer' | 'trailblazer' | 'odyssey' | 'terrarum'

export type RarityLevel = {
  id: RarityId
  index: 0 | 1 | 2 | 3 | 4
  name: string
  points: number
  swatch: string
}

/** Points, and the leagues the answer is worth. A perfect leg is 100. */
export const RARITY_LEVELS: readonly RarityLevel[] = [
  { id: 'tourist', index: 0, name: 'TOURIST', points: 10, swatch: '#9aa3ad' },
  { id: 'explorer', index: 1, name: 'EXPLORER', points: 30, swatch: '#7daa4a' },
  { id: 'trailblazer', index: 2, name: 'TRAILBLAZER', points: 60, swatch: '#3d8fbf' },
  { id: 'odyssey', index: 3, name: 'ODYSSEY', points: 85, swatch: '#7a5caf' },
  { id: 'terrarum', index: 4, name: 'TERRARUM', points: 100, swatch: '#3ec8d8' },
]

export const PERFECT_CHAPTER = RARITY_LEVELS[4].points * 7

/** Kilometers added with each point, so a rarer answer travels farther. */
export const KILOMETERS_PER_POINT = 50

export function distanceKilometers(score: number) {
  return score * KILOMETERS_PER_POINT
}

export function rarityByIndex(index: number) {
  return RARITY_LEVELS[Math.min(4, Math.max(0, index))] ?? RARITY_LEVELS[0]
}

/** Voyage-score bands, each 140 points, colored with that rarity's swatch. */
export function voyageBand(score: number) {
  const clamped = Math.min(PERFECT_CHAPTER, Math.max(0, Math.round(score)))
  const index = clamped === 0 ? 0 : Math.min(4, Math.ceil(clamped / 140) - 1)
  return RARITY_LEVELS[index]
}

const STANDING_CENTER = 0.45
const STANDING_STEEPNESS = 7.5

function scorePlace(score: number) {
  return Math.min(1, Math.max(0, score / PERFECT_CHAPTER))
}

/** Where a voyage score sits on the 700-point scale, as a percent of scores it outranks. */
export function voyageStanding(score: number) {
  const place = scorePlace(score)
  const percent = 100 / (1 + Math.exp(-STANDING_STEEPNESS * (place - STANDING_CENTER)))
  return Math.round(Math.min(99, Math.max(0, percent)))
}

/** Height of the score curve at this voyage score. The peak, at 315, is 1. */
export function voyageDensity(score: number) {
  const z = STANDING_STEEPNESS * (scorePlace(score) - STANDING_CENTER)
  const logistic = Math.exp(-z)
  return (4 * logistic) / (1 + logistic) ** 2
}
