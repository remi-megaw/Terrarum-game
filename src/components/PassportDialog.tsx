import { useEffect, useRef, useState } from 'react'
import { COUNTRIES, type ContinentName } from '../data/countries.ts'
import { COUNTRY_MAP, COUNTRY_MAP_HEIGHT, COUNTRY_MAP_WIDTH } from '../data/countryMap.ts'
import { ACHIEVEMENTS } from '../game/useExpedition.ts'

const CONTINENTS: ContinentName[] = ['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America']
const WORLD_FRAME = { x: 0, y: 0, w: COUNTRY_MAP_WIDTH, h: COUNTRY_MAP_HEIGHT }
const continentFrames = new Map<ContinentName, { x: number; y: number; w: number; h: number }>()

function countryAtMapIndex(index: number) {
  const countryIndex = COUNTRY_MAP[index]
  if (!countryIndex) return null
  return COUNTRIES[countryIndex - 1] ?? null
}

function continentAtMapIndex(index: number): ContinentName | null {
  const country = countryAtMapIndex(index)
  if (!country) return null
  const lon = (((index % COUNTRY_MAP_WIDTH) + 0.5) / COUNTRY_MAP_WIDTH) * 360 - 180
  // Greenland is painted as Denmark, but it sits in North America.
  if (country.id === 'DNK' && lon < -10) return 'North America'
  return country.continent
}

function landFrame(continent: ContinentName) {
  const columns = new Uint8Array(COUNTRY_MAP_WIDTH)
  let minY = COUNTRY_MAP_HEIGHT
  let maxY = 0
  for (let index = 0; index < COUNTRY_MAP.length; index += 1) {
    if (continentAtMapIndex(index) !== continent) continue
    columns[index % COUNTRY_MAP_WIDTH] = 1
    const y = Math.floor(index / COUNTRY_MAP_WIDTH)
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }
  const present: number[] = []
  for (let x = 0; x < COUNTRY_MAP_WIDTH; x += 1) {
    if (columns[x]) present.push(x)
  }
  let widestGap = -1
  let gapAfter = 0
  for (let index = 0; index < present.length; index += 1) {
    const here = present[index]
    const next = present[(index + 1) % present.length]
    const gap = index === present.length - 1 ? COUNTRY_MAP_WIDTH - here + next : next - here
    if (gap > widestGap) {
      widestGap = gap
      gapAfter = index
    }
  }
  const start = present[(gapAfter + 1) % present.length]
  const end = present[gapAfter]
  const width = end >= start ? end - start + 1 : COUNTRY_MAP_WIDTH - start + end + 1
  return { x: start, y: minY, w: width, h: maxY - minY + 1 }
}

function frameFor(continent: ContinentName) {
  const cached = continentFrames.get(continent)
  if (cached) return cached
  const land = landFrame(continent)
  const pad = 12
  let x = land.x - pad
  let y = Math.max(0, land.y - pad)
  let w = land.w + pad * 2
  let h = Math.min(COUNTRY_MAP_HEIGHT - y, land.h + pad + (land.y - y))
  if (w >= COUNTRY_MAP_WIDTH) return WORLD_FRAME
  if (x < 0) x += COUNTRY_MAP_WIDTH
  const ratio = COUNTRY_MAP_WIDTH / COUNTRY_MAP_HEIGHT
  if (w / h < ratio) {
    const want = Math.min(COUNTRY_MAP_WIDTH, Math.round(h * ratio))
    x -= Math.floor((want - w) / 2)
    w = want
    if (x < 0) x += COUNTRY_MAP_WIDTH
  } else if (w / h > ratio) {
    const want = Math.min(COUNTRY_MAP_HEIGHT, Math.round(w / ratio))
    const extra = want - h
    y = Math.max(0, y - Math.floor(extra / 2))
    if (y + want > COUNTRY_MAP_HEIGHT) y = COUNTRY_MAP_HEIGHT - want
    h = want
  }
  const frame = w >= COUNTRY_MAP_WIDTH || h >= COUNTRY_MAP_HEIGHT ? WORLD_FRAME : { x, y, w, h }
  continentFrames.set(continent, frame)
  return frame
}

function paintPassportMap(canvas: HTMLCanvasElement, continent: ContinentName | null, discovered: readonly string[]) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const found = new Set(discovered)
  const frame = continent ? frameFor(continent) : WORLD_FRAME
  const source = document.createElement('canvas')
  source.width = frame.w
  source.height = frame.h
  const sourceCtx = source.getContext('2d')
  if (!sourceCtx) return
  const image = sourceCtx.createImageData(frame.w, frame.h)
  for (let y = 0; y < frame.h; y += 1) {
    for (let x = 0; x < frame.w; x += 1) {
      const mapX = (frame.x + x) % COUNTRY_MAP_WIDTH
      const index = (frame.y + y) * COUNTRY_MAP_WIDTH + mapX
      const country = countryAtMapIndex(index)
      const offset = (y * frame.w + x) * 4
      if (!country) {
        image.data[offset] = 36
        image.data[offset + 1] = 104
        image.data[offset + 2] = 158
      } else {
        const inView = !continent || continentAtMapIndex(index) === continent
        const known = found.has(country.id)
        if (!inView) {
          image.data[offset] = 48
          image.data[offset + 1] = 56
          image.data[offset + 2] = 64
        } else if (known) {
          image.data[offset] = 240
          image.data[offset + 1] = 193
          image.data[offset + 2] = 74
        } else {
          image.data[offset] = 92
          image.data[offset + 1] = 122
          image.data[offset + 2] = 78
        }
      }
      image.data[offset + 3] = 255
    }
  }
  sourceCtx.putImageData(image, 0, 0)
  for (const country of COUNTRIES) {
    if (continent && country.continent !== continent) continue
    let x = ((country.lon + 180) / 360) * COUNTRY_MAP_WIDTH - frame.x
    const y = ((90 - country.lat) / 180) * COUNTRY_MAP_HEIGHT - frame.y
    if (x < 0) x += COUNTRY_MAP_WIDTH
    if (x < 0 || y < 0 || x >= frame.w || y >= frame.h) continue
    sourceCtx.fillStyle = found.has(country.id) ? '#f0c14a' : '#2a2118'
    sourceCtx.fillRect(Math.floor(x), Math.floor(y), 2, 2)
  }
  canvas.width = COUNTRY_MAP_WIDTH
  canvas.height = COUNTRY_MAP_HEIGHT
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(source, 0, 0, COUNTRY_MAP_WIDTH, COUNTRY_MAP_HEIGHT)
}

type PassportDialogProps = {
  open: boolean
  discovered: readonly string[]
  achievements: readonly string[]
  onClose: () => void
}

export function PassportDialog({
  open,
  discovered,
  achievements,
  onClose,
}: PassportDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const mapRef = useRef<HTMLCanvasElement>(null)
  const [continent, setContinent] = useState<ContinentName | null>(null)
  const found = new Set(discovered)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, open])

  useEffect(() => {
    if (open) return
    setContinent(null)
  }, [open])

  useEffect(() => {
    if (!open) return
    const canvas = mapRef.current
    if (!canvas) return
    paintPassportMap(canvas, continent, discovered)
  }, [continent, discovered, open])

  if (!open) return null

  return (
    <main className="passport-screen">
      <div className="passport-top">
        <button ref={closeRef} type="button" className="pixel-button" onClick={onClose}>
          RETURN
        </button>
        <p className="passport-kicker">
          {found.size} / {COUNTRIES.length} COUNTRIES
        </p>
      </div>
      <h1 id="passport-title">Passport</h1>
      <p className="passport-lead">A country is added on your first run of a day.</p>
      <div className="passport-map-frame">
        <canvas
          ref={mapRef}
          className="passport-map"
          width={COUNTRY_MAP_WIDTH}
          height={COUNTRY_MAP_HEIGHT}
          aria-label={continent ? `Map of ${continent}` : 'World map of discovered countries'}
        />
        {continent ? (
          <button type="button" className="pixel-button passport-world" onClick={() => setContinent(null)}>
            VIEW WORLD MAP
          </button>
        ) : null}
      </div>
      <div className="continent-grid">
        {CONTINENTS.map((name) => {
          const group = COUNTRIES.filter((country) => country.continent === name)
          const count = group.filter((country) => found.has(country.id)).length
          const width = group.length === 0 ? 0 : Math.round((count / group.length) * 100)
          return (
            <button
              key={name}
              type="button"
              className="continent-card"
              aria-pressed={continent === name}
              onClick={() => setContinent(name)}
            >
              <h2>{name}</h2>
              <p>
                {count} / {group.length}
              </p>
              <div className="continent-track" aria-hidden="true">
                <span style={{ width: `${width}%` }} />
              </div>
            </button>
          )
        })}
      </div>
      <section className="passport-block">
        <h2>Achievements</h2>
        <ul className="passport-list">
          {ACHIEVEMENTS.map((item) => {
            const earned = achievements.includes(item.label)
            return (
              <li key={item.label} data-earned={earned ? 'yes' : 'no'}>
                {item.label} · {earned ? 'UNLOCKED' : `LOCKED · ${item.need} countries`}
              </li>
            )
          })}
          {CONTINENTS.map((continent) => {
            const earned = achievements.includes(continent)
            const total = COUNTRIES.filter((country) => country.continent === continent).length
            return (
              <li key={continent} data-earned={earned ? 'yes' : 'no'}>
                {continent} · {earned ? 'UNLOCKED' : `LOCKED · all ${total}`}
              </li>
            )
          })}
        </ul>
      </section>
      <section className="passport-block">
        <h2>Discovered {found.size} / {COUNTRIES.length}</h2>
        <ul className="passport-list passport-flags">
          {COUNTRIES.filter((country) => found.has(country.id))
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((country) => (
              <li key={country.id}>
                {country.flag} {country.name}
              </li>
            ))}
        </ul>
      </section>
    </main>
  )
}
