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

/** Where a voyage score sits on the 700-point scale, as a percent of scores it outranks. */
export function voyageStanding(score: number) {
  const place = Math.min(1, Math.max(0, score / PERFECT_CHAPTER))
  const percent = 100 / (1 + Math.exp(-7.5 * (place - 0.45)))
  return Math.round(Math.min(99, Math.max(0, percent)))
}
