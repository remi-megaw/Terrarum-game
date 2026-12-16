import { describe, expect, it } from 'vitest'
import { chapterById, dailyChapter } from './expeditions.ts'
import { isReplay, nextDiscovered, openFinished, recordFirstScore, rememberFinish, resumableRun, todayBoard } from './run.ts'
import type { FinishedDay, LegResult, RunSave } from './storage.ts'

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

  it('keeps today’s finished board and ignores a replay or a short run', () => {
    const flight = (legId: string, rarityName: string): LegResult => ({
      legId,
      prompt: `Prompt ${legId}`,
      answered: true,
      answerId: legId,
      label: legId,
      rarityName,
      points: 30,
      countryId: 'FRA',
      corrected: false,
    })
    const board: FinishedDay = {
      date: '2026-12-16',
      chapterId: 'day',
      score: 210,
      results: Array.from({ length: 7 }, (_, index) => flight(String(index), index === 0 ? 'TERRARUM' : 'EXPLORER')),
    }
    const replay: FinishedDay = { ...board, score: 400 }
    const saved = rememberFinish(null, board, '2026-12-16', 7)
    expect(saved).toEqual(board)
    expect(rememberFinish(null, board, '2026-12-16', 7)).toEqual(board)
    expect(rememberFinish(saved, replay, '2026-12-16', 7)).toBe(saved)
    expect(rememberFinish(null, { ...board, results: board.results.slice(0, 3) }, '2026-12-16', 7)).toBeNull()
    expect(todayBoard(saved, '2026-12-16', 7)?.results.map((result) => result.rarityName)).toEqual(
      board.results.map((result) => result.rarityName),
    )
    expect(todayBoard(saved, '2026-12-17', 7)).toBeNull()
    expect(openFinished({ finished: saved }, '2026-12-16', 7)).toBe(saved)
    expect(openFinished({ finished: null }, '2026-12-16', 7)).toBeNull()
    const day = dailyChapter(new Date('2026-12-16T17:00:00-05:00'))
    const played = day.legs.map((leg) => {
      const answer = leg.answers[0]
      return {
        legId: leg.id,
        prompt: leg.prompt,
        answered: true,
        answerId: answer.id,
        label: answer.label,
        rarityName: answer.rarityName,
        points: answer.points,
        countryId: answer.countryId,
        corrected: false,
      }
    })
    const restored = openFinished(
      {
        finished: rememberFinish(
          null,
          { date: '2026-12-16', chapterId: day.id, score: 180, results: played },
          '2026-12-16',
          7,
        ),
      },
      '2026-12-16',
      7,
    )
    const chapter = chapterById(restored?.chapterId ?? '')
    expect(restored?.results.map((result) => result.prompt)).toEqual(day.legs.map((leg) => leg.prompt))
    expect(restored?.results.map((result) => result.label)).toEqual(played.map((result) => result.label))
    expect(restored?.results.map((result) => result.rarityName)).toEqual(played.map((result) => result.rarityName))
    expect(chapter.legs.map((leg) => leg.id)).toEqual(restored?.results.map((result) => result.legId))
  })

  it('resumes the saved day and ignores a different one', () => {
    const saved = run()
    expect(resumableRun(saved, '2026-12-15', 'day')).toBe(saved)
    expect(resumableRun(saved, '2026-12-16', 'day')).toBeNull()
    expect(resumableRun({ ...saved, phase: 'camp' } as unknown as RunSave, '2026-12-15', 'day')).toBeNull()
  })
})
