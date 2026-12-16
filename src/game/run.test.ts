import { describe, expect, it } from 'vitest'
import { isReplay, nextDiscovered, recordFirstScore, rememberFinish, resumableRun, todayResult } from './run.ts'
import type { FinishedDay, RunSave } from './storage.ts'

const save = {
  chapters: {} as Record<string, { first: number | null; best: number }>,
  completedDays: [] as string[],
}

function run(overrides: Partial<RunSave> = {}): RunSave {
  return {
    chapterId: 'day',
    date: '2026-12-15',
    leg: 2,
    remaining: 11,
    countdown: 0,
    score: 40,
    phase: 'question',
    revealReady: true,
    results: [],
    practice: false,
    award: null,
    reward: null,
    feedback: null,
    marker: null,
    ...overrides,
  }
}

describe('journey runs', () => {
  it('adds a country only on the first run', () => {
    expect(nextDiscovered(['FRA'], 'BRA', false)).toEqual(['FRA', 'BRA'])
    expect(nextDiscovered(['FRA'], 'FRA', false)).toBeNull()
    expect(nextDiscovered(['FRA'], 'BRA', true)).toBeNull()
  })

  it('keeps a first score off the record when the run is a replay', () => {
    const first = recordFirstScore({}, '2026-12-15', 180, false)
    expect(first['2026-12-15']).toEqual({ first: 180, best: 180 })
    expect(recordFirstScore(first, '2026-12-15', 400, true)).toBe(first)
  })

  it('treats a finished day as a replay', () => {
    expect(isReplay(save, '2026-12-15')).toBe(false)
    expect(isReplay({ ...save, completedDays: ['2026-12-15'] }, '2026-12-15')).toBe(true)
  })

  it('keeps today’s official result and ignores a later replay', () => {
    const official: FinishedDay = {
      date: '2026-12-15',
      chapterId: 'day',
      score: 180,
      results: [],
    }
    const replay: FinishedDay = { ...official, score: 400 }
    const archive: FinishedDay = { ...official, date: '2026-12-14', score: 90 }
    expect(rememberFinish(null, official, false, '2026-12-15')).toEqual(official)
    expect(rememberFinish(official, replay, true, '2026-12-15')).toBe(official)
    expect(rememberFinish(official, archive, false, '2026-12-15')).toBe(official)
    expect(todayResult(official, '2026-12-15')).toBe(official)
    expect(todayResult(official, '2026-12-16')).toBeNull()
  })

  it('resumes the saved day and ignores a different one', () => {
    const saved = run()
    expect(resumableRun(saved, '2026-12-15', 'day')).toBe(saved)
    expect(resumableRun(saved, '2026-12-16', 'day')).toBeNull()
    expect(resumableRun({ ...saved, phase: 'camp' } as unknown as RunSave, '2026-12-15', 'day')).toBeNull()
  })
})
