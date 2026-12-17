import { COUNTRIES, type Country } from '../data/countries.ts'

export type TableEntry = {
  id: string
  label: string
  aliases: readonly string[]
}

export type TableMatch =
  | { ok: true; id: string; corrected: boolean }
  | { ok: false; reason: 'empty' | 'unknown' | 'ambiguous' }

const WORD_ABBREVIATIONS: Record<string, string> = {
  st: 'saint',
}

export function normalizeAnswer(value: string) {
  const flat = value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
  return flat.replace(/^the /, '')
}

function expandAbbreviations(value: string) {
  return value
    .split(' ')
    .map((word) => WORD_ABBREVIATIONS[word] ?? word)
    .join(' ')
}

const AMBIGUOUS = new Set<string>(['korea'])
const REAL_COUNTRIES = new Set<string>()

/** Bare "Congo" means the Democratic Republic of the Congo, not the Republic of the Congo. */
const PREFERRED: Record<string, string> = {
  congo: 'COD',
}
{
  const owner = new Map<string, string>()
  for (const country of COUNTRIES) {
    for (const label of [country.name, country.officialName, ...country.aliases]) {
      const key = normalizeAnswer(label)
      if (!key) continue
      REAL_COUNTRIES.add(key)
      const previous = owner.get(key)
      if (!previous) owner.set(key, country.id)
      else if (previous !== country.id) AMBIGUOUS.add(key)
    }
  }
}

function damerau(left: string, right: string) {
  if (Math.abs(left.length - right.length) > 1) return 2
  const rows = left.length + 1
  const cols = right.length + 1
  const grid = Array.from({ length: rows }, () => Array<number>(cols).fill(0))
  for (let row = 0; row < rows; row += 1) grid[row][0] = row
  for (let column = 0; column < cols; column += 1) grid[0][column] = column
  for (let row = 1; row < rows; row += 1) {
    let rowBest = row
    for (let column = 1; column < cols; column += 1) {
      const cost = left[row - 1] === right[column - 1] ? 0 : 1
      let value = Math.min(grid[row - 1][column] + 1, grid[row][column - 1] + 1, grid[row - 1][column - 1] + cost)
      if (row > 1 && column > 1 && left[row - 1] === right[column - 2] && left[row - 2] === right[column - 1]) {
        value = Math.min(value, grid[row - 2][column - 2] + 1)
      }
      grid[row][column] = value
      if (value < rowBest) rowBest = value
    }
    if (rowBest > 1) return 2
  }
  return grid[left.length][right.length]
}

export function matchTable(raw: string, entries: readonly TableEntry[]): TableMatch {
  const typed = normalizeAnswer(raw)
  const key = expandAbbreviations(typed)
  const abbreviated = key !== typed
  if (!key) return { ok: false, reason: 'empty' }
  const preferred = PREFERRED[key]
  if (preferred) {
    return entries.some((entry) => entry.id === preferred)
      ? { ok: true, id: preferred, corrected: false }
      : { ok: false, reason: 'unknown' }
  }
  if (AMBIGUOUS.has(key)) return { ok: false, reason: 'ambiguous' }

  const exactIds = new Set<string>()
  for (const entry of entries) {
    for (const label of [entry.label, ...entry.aliases]) {
      if (normalizeAnswer(label) === key) exactIds.add(entry.id)
    }
  }
  if (exactIds.size > 1) return { ok: false, reason: 'ambiguous' }
  if (exactIds.size === 1) return { ok: true, id: [...exactIds][0], corrected: abbreviated }
  if (key.length < 6 || REAL_COUNTRIES.has(key)) return { ok: false, reason: 'unknown' }

  let winner: string | null = null
  for (const entry of entries) {
    let closest = 2
    for (const label of [entry.label, ...entry.aliases]) {
      const alias = normalizeAnswer(label)
      if (!alias || AMBIGUOUS.has(alias)) continue
      const distance = damerau(key, alias)
      if (distance < closest) closest = distance
    }
    if (closest > 1) continue
    if (winner && winner !== entry.id) return { ok: false, reason: 'ambiguous' }
    winner = entry.id
  }
  if (!winner) return { ok: false, reason: 'unknown' }
  return { ok: true, id: winner, corrected: true }
}

export function countryEntries(): TableEntry[] {
  return COUNTRIES.map((country: Country) => ({
    id: country.id,
    label: country.name,
    aliases: [country.officialName, ...country.aliases],
  }))
}
