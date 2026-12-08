import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { createToneAudio } from './audio/tones.ts'
import { AnswerField } from './components/AnswerField.tsx'
import { CountdownBar } from './components/CountdownBar.tsx'
import { EarthGlobe } from './components/EarthGlobe.tsx'
import { PassportDialog } from './components/PassportDialog.tsx'
import { QuestionProgress } from './components/QuestionProgress.tsx'
import { QuestionPrompt } from './components/QuestionPrompt.tsx'
import { RarityScale } from './components/RarityScale.tsx'
import { SkyBackground } from './components/SkyBackground.tsx'
import { TopBar } from './components/TopBar.tsx'
import { CHAPTERS, dailyChapter, unlockedChapterCount } from './game/expeditions.ts'
import { RARITY_LEVELS, PERFECT_CHAPTER, distanceKilometers, voyageStanding } from './game/scoring.ts'
import { loadSave, writeSave } from './game/storage.ts'
import { useExpedition, type Award } from './game/useExpedition.ts'
import type { ThemeName } from './types.ts'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion.ts'

const QUESTION_ID = 'daily-question'

export default function App() {
  const audio = useRef(createToneAudio())
  const stored = useRef(loadSave())
  const [muted, setMuted] = useState(stored.current.muted)
  const [musicVolume, setMusicVolume] = useState(stored.current.musicVolume)
  const [passportOpen, setPassportOpen] = useState(false)
  const [entered, setEntered] = useState(false)
  const [theme, setTheme] = useState<ThemeName>(() => (localStorage.getItem('terrarum-theme') === 'night' ? 'night' : 'day'))
  const motionOn = !usePrefersReducedMotion()
  const game = useExpedition(audio.current)
  const closePassport = useCallback(() => setPassportOpen(false), [])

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
  const begin = () => {
    audio.current.unlock()
    audio.current.depart()
    audio.current.startMusic()
    audio.current.settle()
    setEntered(true)
    game.setOut(dailyChapter().id)
  }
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
              <div className="journey journey-start">
                <button type="button" className="pixel-button begin" data-sound="own" onClick={begin}>
                  BEGIN JOURNEY
                </button>
                <button type="button" className="pixel-button passport-launch" onClick={() => setPassportOpen(true)}>
                  PASSPORT
                </button>
              </div>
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
                onAgain={() => game.setOut(dailyChapter().id)}
                onPassport={() => setPassportOpen(true)}
                onHome={() => {
                  setEntered(false)
                  game.backToCamp()
                }}
              />
            ) : null}
            </div>
            ) : null}
          </div>
        </main>

        {entered && game.phase !== 'results' ? <RarityScale /> : null}
      </div>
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
      <p>
        Tiers are assigned in this answer table. A larger recorded population is treated as more familiar and scores
        fewer points. These are not player statistics.
      </p>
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

function Results({
  score,
  results,
  legs,
  onAgain,
  onPassport,
  onHome,
}: {
  score: number
  results: ReturnType<typeof useExpedition>['results']
  legs: ReturnType<typeof useExpedition>['chapter']['legs']
  onAgain: () => void
  onPassport: () => void
  onHome: () => void
}) {
  return (
    <>
      <p className="question-panel">
        Today&apos;s Journey
        <br />
        Score {score}/{PERFECT_CHAPTER}
        <br />
        Better than {voyageStanding(score)}%
      </p>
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
                <p>{result.prompt}</p>
                {leg ? <FlightTable prompt={leg} chosenId={result.answerId} /> : null}
              </details>
            </li>
          )
        })}
      </ul>
      <div className="row-actions journey-end">
        <button type="button" className="pixel-button" onClick={onHome}>
          RETURN TO ORBIT
        </button>
        <button type="button" className="pixel-button" onClick={onAgain}>
          PLAY JOURNEY AGAIN
        </button>
        <button type="button" className="pixel-button" onClick={onPassport}>
          PASSPORT
        </button>
      </div>
    </>
  )
}
