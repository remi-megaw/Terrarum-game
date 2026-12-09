import { useCallback, useEffect, useRef, useState } from 'react'
import type { ToneAudio } from '../audio/tones.ts'
import type { GeoPoint, Rush } from '../components/EarthGlobe.tsx'
import { COUNTRIES, type ContinentName } from '../data/countries.ts'
import { matchTable } from './answers.ts'
import {
  chapterById,
  CHAPTERS,
  DEPARTURE_SECONDS,
  LEG_SECONDS,
  LEGS_PER_CHAPTER,
  easternDate,
  utcDate,
} from './expeditions.ts'
import { rarityByIndex } from './scoring.ts'
import { loadSave, writeSave, type ChapterScore, type LegResult, type SaveData } from './storage.ts'

export type Award = {
  label: string
  rarityName: string
  points: number
  swatch: string
  note: string
}

const CONTINENTS: ContinentName[] = ['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America']

export const ACHIEVEMENTS: readonly { need: number; label: string }[] = [
  { need: 1, label: 'First country' },
  { need: 10, label: '10 countries' },
  { need: 50, label: '50 countries' },
  { need: 100, label: '100 countries' },
  { need: 150, label: '150 countries' },
  { need: 197, label: 'All 197 countries' },
]

export function achievementsFor(discovered: readonly string[]) {
  const found = new Set(discovered)
  const earned: string[] = []
  for (const mark of ACHIEVEMENTS) {
    if (found.size >= mark.need) earned.push(mark.label)
  }
  for (const continent of CONTINENTS) {
    const group = COUNTRIES.filter((country) => country.continent === continent)
    if (group.length > 0 && group.every((country) => found.has(country.id))) earned.push(continent)
  }
  return earned
}

type Phase = 'camp' | 'countdown' | 'question' | 'reveal' | 'results'

export function useExpedition(audio: ToneAudio) {
  const saveRef = useRef<SaveData>(loadSave())
  const audioRef = useRef(audio)
  audioRef.current = audio
  const [phase, setPhase] = useState<Phase>('camp')
  const [chapterId, setChapterId] = useState(CHAPTERS[0].id)
  const [leg, setLeg] = useState(0)
  const [remaining, setRemaining] = useState(LEG_SECONDS)
  const [countdown, setCountdown] = useState(DEPARTURE_SECONDS)
  const [score, setScore] = useState(0)
  const [results, setResults] = useState<LegResult[]>([])
  const [practice, setPractice] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [reward, setReward] = useState<string | null>(null)
  const [award, setAward] = useState<Award | null>(null)
  const [example, setExample] = useState<string | null>(null)
  const [wrongKey, setWrongKey] = useState(0)
  const [scopeOpen, setScopeOpen] = useState(false)
  const [rush, setRush] = useState<Rush | null>(null)
  const [marker, setMarker] = useState<GeoPoint | null>(null)
  const [revealReady, setRevealReady] = useState(true)
  const [discovered, setDiscovered] = useState<string[]>(saveRef.current.discovered)
  const [scores] = useState<Record<string, ChapterScore>>({})
  const [pickedId, setPickedId] = useState(CHAPTERS[0].id)
  const [completedDays, setCompletedDays] = useState<string[]>(saveRef.current.completedDays ?? [])
  const journeyDateRef = useRef<string | null>(null)

  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const chapterRef = useRef(chapterId)
  chapterRef.current = chapterId
  const legRef = useRef(leg)
  legRef.current = leg
  const resultsRef = useRef(results)
  resultsRef.current = results
  const expiredId = useRef('')
  const busy = useRef(false)
  const lookToken = useRef(1)

  const chapter = chapterById(chapterId)
  const prompt = chapter.legs[leg] ?? chapter.legs[0]

  const persist = useCallback((recipe: (save: SaveData) => void) => {
    recipe(saveRef.current)
    writeSave(saveRef.current)
  }, [])

  useEffect(() => {
    persist((save) => {
      save.run = null
      save.chapters = {}
    })
  }, [persist])

  useEffect(() => {
    if (phase !== 'countdown') return
    if (countdown <= 0) {
      setPhase('question')
      setRemaining(LEG_SECONDS)
      busy.current = false
      expiredId.current = ''
      return
    }
    const id = window.setTimeout(() => setCountdown((value) => value - 1), 1000)
    return () => window.clearTimeout(id)
  }, [countdown, phase, leg])

  const expire = useCallback(() => {
    const current = chapterById(chapterRef.current).legs[legRef.current]
    if (!current || expiredId.current === current.id || phaseRef.current !== 'question') return
    expiredId.current = current.id
    busy.current = true
    const sample = current.answers.find((answer) => answer.id === current.exampleId) ?? current.answers[0]
    const nextResult: LegResult = {
      legId: current.id,
      prompt: current.prompt,
      answered: false,
      answerId: null,
      label: null,
      rarityName: null,
      points: 0,
      countryId: null,
      corrected: false,
    }
    setResults((currentResults) => [...currentResults, nextResult])
    setAward(null)
    setReward('Lost the trail. Score 0.')
    setExample(sample ? `${sample.label}. ${sample.fact}` : null)
    setFeedback(null)
    setRevealReady(true)
    setPhase('reveal')
    audioRef.current.timeout()
  }, [])

  useEffect(() => {
    if (phase !== 'question') return
    if (remaining <= 0) {
      expire()
      return
    }
    const id = window.setTimeout(() => setRemaining((value) => value - 1), 1000)
    return () => window.clearTimeout(id)
  }, [expire, phase, remaining, leg])

  const submit = useCallback(
    (raw: string) => {
      if (busy.current || phaseRef.current !== 'question') return
      const current = chapterById(chapterRef.current).legs[legRef.current]
      if (!current) return
      const match = matchTable(raw, current.answers)
      if (!match.ok) {
        setFeedback(match.reason === 'ambiguous' ? 'That name is ambiguous.' : 'No road by that name.')
        setWrongKey((value) => value + 1)
        audioRef.current.wrong()
        return
      }
      busy.current = true
      expiredId.current = current.id
      const answer = current.answers.find((item) => item.id === match.id) ?? current.answers[0]
      const nextResult: LegResult = {
        legId: current.id,
        prompt: current.prompt,
        answered: true,
        answerId: answer.id,
        label: answer.label,
        rarityName: answer.rarityName,
        points: answer.points,
        countryId: answer.countryId,
        corrected: match.corrected,
      }
      setResults((currentResults) => [...currentResults, nextResult])
      setScore((value) => value + answer.points)
      const known = new Set(saveRef.current.discovered)
      const fresh = !known.has(answer.countryId)
      if (fresh) {
        const nextFound = [...saveRef.current.discovered, answer.countryId]
        const achievements = achievementsFor(nextFound)
        setDiscovered(nextFound)
        persist((save) => {
          save.discovered = nextFound
          save.achievements = achievements
        })
      }
      const accepted = match.corrected ? `Accepted as ${answer.label}.` : ''
      const passport = fresh ? 'New country in the passport!' : ''
      const rarity = rarityByIndex(answer.tier)
      setAward({
        label: answer.label,
        rarityName: answer.rarityName,
        points: answer.points,
        swatch: rarity.swatch,
        note: [accepted, passport].filter(Boolean).join(' '),
      })
      setReward(null)
      setExample(null)
      setFeedback(null)
      setRevealReady(false)
      setMarker({ lat: answer.lat, lon: answer.lon, countryId: answer.countryId })
      setRush({ token: lookToken.current, tier: answer.tier })
      lookToken.current += 1
      setPhase('reveal')
      audioRef.current.correct(answer.tier)
      audioRef.current.gust(answer.tier)
    },
    [persist],
  )

  const rushRef = useRef(rush)
  rushRef.current = rush
  const onRushDone = useCallback((token: number) => {
    if (rushRef.current?.token !== token) return
    setRevealReady(true)
  }, [])

  const setOut = useCallback((id: string, date?: string | null) => {
    journeyDateRef.current = date ?? null
    const next = chapterById(id)
    busy.current = false
    expiredId.current = ''
    setChapterId(next.id)
    setPractice(false)
    setLeg(0)
    setScore(0)
    setResults([])
    setCountdown(DEPARTURE_SECONDS)
    setRemaining(LEG_SECONDS)
    setFeedback(null)
    setReward(null)
    setAward(null)
    setExample(null)
    setWrongKey(0)
    setScopeOpen(false)
    setRush(null)
    setMarker(null)
    setRevealReady(true)
    setPhase('countdown')
  }, [])

  const pressOn = useCallback(() => {
    if (phaseRef.current !== 'reveal' || !revealReady) return
    if (legRef.current >= LEGS_PER_CHAPTER - 1) {
      const date = journeyDateRef.current ?? easternDate()
      setCompletedDays((current) => {
        if (current.includes(date)) return current
        const next = [...current, date]
        persist((save) => {
          save.completedDays = next
        })
        return next
      })
      setRush(null)
      setMarker(null)
      setPhase('results')
      audioRef.current.complete()
      return
    }
    busy.current = false
    expiredId.current = ''
    setLeg((value) => value + 1)
    setCountdown(DEPARTURE_SECONDS)
    setFeedback(null)
    setReward(null)
    setAward(null)
    setExample(null)
    setWrongKey(0)
    setScopeOpen(false)
    setRush(null)
    setMarker(null)
    setRevealReady(true)
    setPhase('countdown')
  }, [persist, revealReady])

  const backToCamp = useCallback(() => {
    setPhase('camp')
    setScore(0)
    setResults([])
    setRush(null)
    setMarker(null)
  }, [])

  const best = Math.max(0, ...Object.values(scores).map((item) => item.best))
  const finishedCount = Object.values(scores).filter((item) => item.first != null).length
  const today = utcDate()

  return {
    phase,
    chapter,
    prompt,
    leg,
    total: LEGS_PER_CHAPTER,
    remaining,
    seconds: LEG_SECONDS,
    countdown,
    score,
    results,
    practice,
    feedback,
    reward,
    award,
    example,
    wrongKey,
    scopeOpen,
    setScopeOpen,
    rush,
    marker,
    revealReady,
    discovered,
    achievements: achievementsFor(discovered),
    scores,
    best,
    finishedCount,
    today,
    pickedId,
    setPickedId,
    completedDays,
    submit,
    onRushDone,
    setOut,
    pressOn,
    backToCamp,
  }
}
