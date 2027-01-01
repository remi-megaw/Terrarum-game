import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { toneAudio } from './audio/tones.ts'
import { AnswerField } from './components/AnswerField.tsx'
import { CountdownBar } from './components/CountdownBar.tsx'
import { EarthGlobe } from './components/EarthGlobe.tsx'
import { PassportDialog } from './components/PassportDialog.tsx'
import { PlusComingSoon, plusTeaserHidden } from './components/PlusComingSoon.tsx'
import { QuestionProgress } from './components/QuestionProgress.tsx'
import { QuestionPrompt } from './components/QuestionPrompt.tsx'
import { RarityScale } from './components/RarityScale.tsx'
import { SkyBackground } from './components/SkyBackground.tsx'
import { TopBar } from './components/TopBar.tsx'
import { archiveCalendar, CHAPTERS, dailyChapter, easternDate, LEGS_PER_CHAPTER, unlockedChapterCount, type CalendarDay } from './game/expeditions.ts'
import { RARITY_LEVELS, distanceKilometers } from './game/scoring.ts'
import { ScoreCurve } from './components/ScoreCurve.tsx'
import { openFinished } from './game/run.ts'
import { loadSave, writeSave } from './game/storage.ts'
import { useExpedition, type Award } from './game/useExpedition.ts'
import type { ThemeName } from './types.ts'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion.ts'

const QUESTION_ID = 'daily-question'

export default function App() {
  const audio = useRef(toneAudio())
  const stored = useRef(loadSave())
  const [muted, setMuted] = useState(stored.current.muted)
  const [musicVolume, setMusicVolume] = useState(stored.current.musicVolume)
  const [passportOpen, setPassportOpen] = useState(false)
  const [plusSoonOpen, setPlusSoonOpen] = useState(() => !plusTeaserHidden())
  const [entered, setEntered] = useState(
    () => openFinished(stored.current, easternDate(), LEGS_PER_CHAPTER) != null,
  )
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [journeyDate, setJourneyDate] = useState<string | null>(null)
  const [theme, setTheme] = useState<ThemeName>(() => (localStorage.getItem('terrarum-theme') === 'night' ? 'night' : 'day'))
  const motionOn = !usePrefersReducedMotion()
  const game = useExpedition(audio.current)
  const closePassport = useCallback(() => setPassportOpen(false), [])
  const closePlusSoon = useCallback(() => setPlusSoonOpen(false), [])

  useLayoutEffect(() => {
    document.body.dataset.theme = theme
    localStorage.setItem('terrarum-theme', theme)
    document.body.dataset.motion = motionOn ? 'on' : 'off'
    const save = loadSave()
    save.muted = muted
    save.musicVolume = musicVolume
    writeSave(save)
    audio.current.setVolume(musicVolume)
    audio.current.setMuted(muted)
    audio.current.unlock()
  }, [motionOn, muted, musicVolume, theme])

  const musicScreen = !entered || game.phase === 'results' ? 'open' : 'play'
  useEffect(() => {
    audio.current.startMusic()
    if (musicScreen === 'open') audio.current.brighten()
    else audio.current.settle()
  }, [musicScreen])

  useLayoutEffect(() => {
    const unlock = () => audio.current.unlock()
    const tapMenu = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const button = target.closest('button')
      if (!(button instanceof HTMLButtonElement) || button.disabled) return
      if (button.dataset.sound === 'own' || button.type === 'submit') return
      audio.current.unlock()
      audio.current.tap()
    }
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    document.addEventListener('click', tapMenu, true)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      document.removeEventListener('click', tapMenu, true)
    }
  }, [])

  const playing = entered && (game.phase === 'countdown' || game.phase === 'question' || game.phase === 'reveal')
  const begin = (chapterId = dailyChapter().id, date: string | null = null) => {
    audio.current.unlock()
    audio.current.depart()
    audio.current.startMusic()
    audio.current.settle()
    setArchiveOpen(false)
    setJourneyDate(date)
    setEntered(true)
    game.setOut(chapterId, date)
  }
  const leaveToStart = () => {
    setArchiveOpen(false)
    setJourneyDate(null)
    setPassportOpen(false)
    setEntered(false)
    game.backToCamp()
  }
  const openSite = () => {
    setArchiveOpen(false)
    setPassportOpen(false)
    if (playing) {
      leaveToStart()
      return
    }
    if (game.reopenToday()) {
      setJourneyDate(null)
      setEntered(true)
      return
    }
    leaveToStart()
  }
  const today = easternDate()
  const months = archiveCalendar(today)
  const openCount = unlockedChapterCount(game.today)
  const picked = CHAPTERS.find((chapter) => chapter.id === game.pickedId) ?? CHAPTERS[openCount - 1]
  const score = game.score

  if (passportOpen) {
    return (
      <>
        <SkyBackground theme={theme} motion={motionOn} cinematic={false} rush={0} />
        <PassportDialog
          open
          discovered={game.discovered}
          achievements={game.achievements}
          onClose={closePassport}
        />
        <Analytics />
      </>
    )
  }

  return (
    <>
      <SkyBackground
        theme={theme}
        motion={motionOn}
        cinematic={false}
        rush={entered && game.phase === 'reveal' && !game.revealReady && game.rush ? game.rush.tier + 1 : 0}
      />
      <div className="shell" data-screen={game.phase === 'results' ? 'results' : entered ? 'play' : 'start'}>
        <TopBar
          score={score}
          distance={distanceKilometers(score)}
          countriesFound={game.discovered.length}
          countriesTotal={197}
          muted={muted}
          volume={musicVolume}
          theme={theme}
          onVolume={(value) => {
            audio.current.unlock()
            audio.current.setVolume(value)
            setMusicVolume(value)
          }}
          onToggleSound={() => {
            if (muted) {
              audio.current.setMuted(false)
              setMuted(false)
              audio.current.tap()
              return
            }
            audio.current.setMuted(true)
            setMuted(true)
          }}
          onToggleTheme={() => setTheme((current) => (current === 'day' ? 'night' : 'day'))}
          onOpenPassport={() => setPassportOpen(true)}
          onOpenPlus={() => setPlusSoonOpen(true)}
          onHome={openSite}
        />

        <main className="stage">
          {entered ? (
            <QuestionProgress
              current={playing ? game.leg + 1 : 0}
              total={game.total}
              complete={game.phase === 'results'}
              colors={game.results.map(
                (result) => RARITY_LEVELS.find((level) => level.name === result.rarityName)?.swatch ?? null,
              )}
            />
          ) : null}
          <EarthGlobe
            animate={motionOn}
            theme={theme}
            locked={game.phase === 'reveal' && !game.revealReady}
            showControls={entered}
            rush={game.rush}
            marker={entered ? game.marker : null}
            onRushDone={game.onRushDone}
          />
          <div className="play-column">
            {!entered ? (
              <>
                <div className="journey journey-start">
                  <button type="button" className="pixel-button begin" data-sound="own" onClick={() => begin()}>
                    BEGIN JOURNEY
                  </button>
                  <button type="button" className="pixel-button passport-launch" onClick={() => setPassportOpen(true)}>
                    PASSPORT
                  </button>
                  <button
                    type="button"
                    className="pixel-button archive-launch"
                    aria-pressed={archiveOpen}
                    onClick={() => setArchiveOpen((open) => !open)}
                  >
                    ARCHIVE
                  </button>
                </div>
                {archiveOpen ? (
                  <ArchiveCalendar
                    months={months}
                    completed={game.completedDays}
                    onPlay={(day) => begin(day.chapterId ?? dailyChapter().id, day.date === today ? null : day.date)}
                    onClose={() => setArchiveOpen(false)}
                  />
                ) : null}
              </>
            ) : null}
            {entered ? (
            <div className="journey journey-play">
            {game.phase === 'camp' ? (
              <Camp
                pickedNumber={picked.number}
                openCount={openCount}
                scores={game.scores}
                onPick={game.setPickedId}
                onStart={() => game.setOut(picked.id)}
              />
            ) : null}
            {playing ? (
              <>
                {game.phase === 'countdown' ? (
                  <p className="question-panel">DEPARTING IN {Math.max(game.countdown, 1)}</p>
                ) : null}
                {game.phase === 'question' ? (
                  <CountdownBar key={game.leg} total={game.seconds} remaining={game.remaining} />
                ) : null}
                <QuestionPrompt id={QUESTION_ID} prompt={game.prompt.prompt} aside={game.prompt.aside} />
                {game.award ? <AwardCard award={game.award} /> : null}
                {game.reward ? <p className="reward sky-text">{game.reward}</p> : null}
                {game.feedback ? <p className="feedback sky-text">{game.feedback}</p> : null}
                {game.phase === 'question' ? (
                  <AnswerField labelledBy={QUESTION_ID} shakeKey={game.wrongKey} onSubmit={game.submit} />
                ) : null}
                {game.phase === 'reveal' ? (
                  <div className="row-actions">
                    <button type="button" className="pixel-button" disabled={!game.revealReady} onClick={game.pressOn}>
                      {game.leg === game.total - 1 ? 'END JOURNEY' : 'NEXT DESTINATION'}
                    </button>
                  </div>
                ) : null}
              </>
            ) : null}
            {game.phase === 'results' ? (
              <Results
                score={game.score}
                results={game.results}
                legs={game.chapter.legs}
                heading={journeyDate ? formatJourneyDate(journeyDate) : "Today's Journey"}
                archiveOpen={archiveOpen}
                months={months}
                completed={game.completedDays}
                practice={game.practice}
                onAgain={() => game.setOut(game.chapter.id, journeyDate)}
                onPassport={() => setPassportOpen(true)}
                onArchive={() => setArchiveOpen(true)}
                onPlayArchive={(day) => begin(day.chapterId ?? dailyChapter().id, day.date === today ? null : day.date)}
                onCloseArchive={() => setArchiveOpen(false)}
                onHome={leaveToStart}
              />
            ) : null}
            </div>
            ) : null}
          </div>
        </main>

        {entered && game.phase !== 'results' ? <RarityScale /> : null}
      </div>
      <PlusComingSoon open={plusSoonOpen} onClose={closePlusSoon} />
      <Analytics />
    </>
  )
}

function Camp({
  pickedNumber,
  openCount,
  scores,
  onPick,
  onStart,
}: {
  pickedNumber: number
  openCount: number
  scores: ReturnType<typeof useExpedition>['scores']
  onPick: (id: string) => void
  onStart: () => void
}) {
  return (
    <>
      <p className="question-panel">
        Seven flights. Twenty-five seconds each. A rarer answer scores higher. One answer ends the flight. A miss can
        be retried until the clock runs out.
      </p>
      <div className="row-actions">
        <button type="button" className="pixel-button" onClick={onStart}>
          SET OUT
        </button>
      </div>
      <ul className="camp-list">
        {CHAPTERS.map((chapter) => {
          const open = chapter.number <= openCount
          const score = scores[chapter.id]
          return (
            <li key={chapter.id}>
              <button
                type="button"
                className="pixel-button camp-chapter"
                aria-pressed={chapter.number === pickedNumber}
                disabled={!open}
                onClick={() => onPick(chapter.id)}
              >
                {chapter.number}. {chapter.title}
                {score?.first != null ? ` · first ${score.first}` : ''}
                {score && score.best > 0 ? ` · best ${score.best}` : ''}
                {open ? '' : ' · locked'}
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function AwardCard({ award }: { award: Award }) {
  return (
    <div className="award" style={{ '--rarity': award.swatch } as CSSProperties}>
      <p className="award-label">{award.label}</p>
      <p className="award-rarity">{award.rarityName}</p>
      <p className="award-points">{award.points}</p>
      {award.note ? <p className="award-note">{award.note}</p> : null}
    </div>
  )
}

function FlightTable({
  prompt,
  chosenId,
}: {
  prompt: ReturnType<typeof useExpedition>['prompt']
  chosenId: string | null
}) {
  return (
    <div className="flight-table">
      <p>Tiers are assigned in this answer table.</p>
      {RARITY_LEVELS.map((tier) => {
        const group = prompt.answers.filter((answer) => answer.tier === tier.index)
        if (group.length === 0) return null
        const name = (answer: (typeof group)[number]) =>
          answer.id === chosenId ? `${answer.label} (yours)` : answer.label
        if (tier.index === 4) {
          return (
            <div key={tier.id} className="terrarum-key" style={{ color: tier.swatch }}>
              <p>
                {tier.name} {tier.points}
              </p>
              <ul>
                {group.map((answer) => (
                  <li key={answer.id}>
                    <span className="terrarum-name">{name(answer)}</span>
                    <span className="terrarum-fact">{answer.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        }
        return (
          <p key={tier.id} style={{ color: tier.swatch }}>
            {tier.name} {tier.points}: {group.map(name).join(', ')}
          </p>
        )
      })}
    </div>
  )
}

function formatJourneyDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

function ArchiveCalendar({
  months,
  completed,
  onPlay,
  onClose,
}: {
  months: ReturnType<typeof archiveCalendar>
  completed: readonly string[]
  onPlay: (day: CalendarDay) => void
  onClose: () => void
}) {
  const done = new Set(completed)
  const [monthIndex, setMonthIndex] = useState(() => Math.max(0, months.length - 1))
  const month = months[Math.min(monthIndex, Math.max(0, months.length - 1))]
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!month) return null

  return (
    <div className="archive-calendar">
      <section>
        <div className="cal-month">
          <button
            type="button"
            className="cal-arrow"
            aria-label="Previous month"
            disabled={monthIndex <= 0}
            onClick={() => setMonthIndex((index) => Math.max(0, index - 1))}
          >
            ‹
          </button>
          <h2>{month.label}</h2>
          <button
            type="button"
            className="cal-arrow"
            aria-label="Next month"
            disabled={monthIndex >= months.length - 1}
            onClick={() => setMonthIndex((index) => Math.min(months.length - 1, index + 1))}
          >
            ›
          </button>
        </div>
        <div className="cal-weekdays" aria-hidden="true">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
        <div className="cal-grid">
          {month.cells.map((cell, index) => {
            if (!cell || !cell.chapterId) {
              return (
                <span key={cell?.date ?? `blank-${index}`} className="cal-day" data-state={cell ? cell.state : 'blank'}>
                  {cell?.day ?? ''}
                </span>
              )
            }
            const finished = done.has(cell.date)
            return (
              <button
                key={cell.date}
                type="button"
                className="cal-day"
                data-state={cell.state}
                data-done={finished ? 'yes' : 'no'}
                aria-label={`${formatJourneyDate(cell.date)}, ${finished ? 'finished' : 'not finished'}`}
                onClick={() => onPlay(cell)}
              >
                <span>{cell.day}</span>
                <span className="cal-mark">{finished ? '✓' : ''}</span>
              </button>
            )
          })}
        </div>
      </section>
      <p className="cal-legend">
        <span data-done="yes">Finished</span>
        <span data-done="no">Not finished</span>
      </p>
      <div className="row-actions">
        <button type="button" className="pixel-button" onClick={onClose}>
          BACK
        </button>
      </div>
    </div>
  )
}

function Results({
  score,
  results,
  legs,
  heading,
  archiveOpen,
  months,
  completed,
  practice,
  onAgain,
  onPassport,
  onArchive,
  onPlayArchive,
  onCloseArchive,
  onHome,
}: {
  score: number
  results: ReturnType<typeof useExpedition>['results']
  legs: ReturnType<typeof useExpedition>['chapter']['legs']
  heading: string
  archiveOpen: boolean
  months: ReturnType<typeof archiveCalendar>
  completed: readonly string[]
  practice: boolean
  onAgain: () => void
  onPassport: () => void
  onArchive: () => void
  onPlayArchive: (day: CalendarDay) => void
  onCloseArchive: () => void
  onHome: () => void
}) {
  return (
    <>
      <ScoreCurve heading={heading} score={score} practice={practice} />
      <ul className="result-list">
        {results.map((result, index) => {
          const leg = legs[index]
          const swatch = RARITY_LEVELS.find((level) => level.name === result.rarityName)?.swatch
          return (
            <li key={result.legId}>
              <details>
                <summary>
                  Flight {index + 1}:{' '}
                  {result.answered ? (
                    <>
                      {result.label} · <span style={{ color: swatch }}>{result.rarityName}</span> ·{' '}
                      <span style={{ color: swatch }}>{result.points}</span>
                    </>
                  ) : (
                    '0'
                  )}
                </summary>
                <p className="flight-prompt">{result.prompt}</p>
                {leg ? <FlightTable prompt={leg} chosenId={result.answerId} /> : null}
              </details>
            </li>
          )
        })}
      </ul>
      {archiveOpen ? (
        <ArchiveCalendar
          months={months}
          completed={completed}
          onPlay={onPlayArchive}
          onClose={onCloseArchive}
        />
      ) : (
        <div className="row-actions journey-end">
          <button type="button" className="pixel-button" onClick={onHome}>
            RETURN TO ORBIT
          </button>
          <button type="button" className="pixel-button" onClick={onAgain}>
            PLAY JOURNEY AGAIN
          </button>
          <button type="button" className="pixel-button" onClick={onArchive}>
            ARCHIVE
          </button>
          <button type="button" className="pixel-button" onClick={onPassport}>
            PASSPORT
          </button>
        </div>
      )}
    </>
  )
}
