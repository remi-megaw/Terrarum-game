export type LegResult = {
  legId: string
  prompt: string
  answered: boolean
  answerId: string | null
  label: string | null
  rarityName: string | null
  points: number
  countryId: string | null
  corrected: boolean
}

export type RunSave = {
  chapterId: string
  date: string
  leg: number
  remaining: number
  countdown: number
  score: number
  phase: 'countdown' | 'question' | 'reveal'
  revealReady: boolean
  results: LegResult[]
  practice: boolean
  award: {
    label: string
    rarityName: string
    points: number
    swatch: string
    note: string
  } | null
  reward: string | null
  feedback: string | null
  marker: { lat: number; lon: number; countryId: string } | null
}

export type ChapterScore = {
  first: number | null
  best: number
}

export type SaveData = {
  muted: boolean
  musicVolume: number
  discovered: string[]
  achievements: string[]
  chapters: Record<string, ChapterScore>
  completedDays: string[]
  run: RunSave | null
}

const KEY = 'terrarum-v2'
const OLD_KEY = 'terrarum-v1'
let memory: SaveData | null = null

function musicLevel(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 1
}

function empty(): SaveData {
  return {
    muted: false,
    musicVolume: 1,
    discovered: [],
    achievements: [],
    chapters: {},
    completedDays: [],
    run: null,
  }
}

export function loadSave(): SaveData {
  if (memory) return memory
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>
      memory = {
        ...empty(),
        ...parsed,
        discovered: parsed.discovered ?? [],
        musicVolume: musicLevel(parsed.musicVolume),
        achievements: parsed.achievements ?? [],
        chapters: parsed.chapters ?? {},
        completedDays: parsed.completedDays ?? [],
        run: parsed.run ?? null,
      }
      return memory
    }
    const previous = localStorage.getItem(OLD_KEY)
    const discovered =
      previous && typeof previous === 'string'
        ? ((JSON.parse(previous) as { discovered?: string[] }).discovered ?? [])
        : []
    memory = { ...empty(), discovered: Array.isArray(discovered) ? discovered : [] }
    return memory
  } catch {
    memory = empty()
    return memory
  }
}

export function writeSave(save: SaveData) {
  memory = save
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    memory = save
  }
}
