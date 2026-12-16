import type { ChapterScore, FinishedDay, RunSave, SaveData } from './storage.ts'

export function isReplay(save: Pick<SaveData, 'chapters' | 'completedDays'>, date: string) {
  return save.chapters[date]?.first != null || save.completedDays.includes(date)
}

export function resumableRun(run: RunSave | null, date: string, chapterId: string) {
  if (!run || run.date !== date || run.chapterId !== chapterId) return null
  if (run.phase !== 'countdown' && run.phase !== 'question' && run.phase !== 'reveal') return null
  return run
}

export function nextDiscovered(discovered: readonly string[], countryId: string, replay: boolean) {
  if (replay || discovered.includes(countryId)) return null
  return [...discovered, countryId]
}

export function todayBoard(finished: FinishedDay | null | undefined, today: string, flights: number) {
  if (!finished || finished.date !== today || finished.results.length !== flights) return null
  return finished
}

export function rememberFinish(finished: FinishedDay | null, next: FinishedDay, today: string, flights: number) {
  if (next.date !== today || next.results.length !== flights) return finished
  if (finished?.date === today && finished.results.length === flights) return finished
  return next
}

export function openFinished(save: Pick<SaveData, 'finished'>, today: string, flights: number) {
  return todayBoard(save.finished, today, flights)
}

export function recordFirstScore(
  chapters: Record<string, ChapterScore>,
  date: string,
  score: number,
  replay: boolean,
) {
  if (replay || chapters[date]?.first != null) return chapters
  return { ...chapters, [date]: { first: score, best: score } }
}
