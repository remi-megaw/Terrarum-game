import { useEffect, useRef, useState } from 'react'
import { COUNTRIES, type ContinentName } from '../data/countries.ts'
import { COUNTRY_MAP, COUNTRY_MAP_HEIGHT, COUNTRY_MAP_WIDTH } from '../data/countryMap.ts'
import { ACHIEVEMENTS } from '../game/useExpedition.ts'

const CONTINENTS: ContinentName[] = ['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America']

function paintPassportMap(canvas: HTMLCanvasElement, continent: ContinentName | null, discovered: readonly string[]) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const found = new Set(discovered)
  canvas.width = COUNTRY_MAP_WIDTH
  canvas.height = COUNTRY_MAP_HEIGHT
  const image = ctx.createImageData(COUNTRY_MAP_WIDTH, COUNTRY_MAP_HEIGHT)
  for (let index = 0; index < COUNTRY_MAP.length; index += 1) {
    const countryIndex = COUNTRY_MAP[index]
    const offset = index * 4
    if (!countryIndex) {
      image.data[offset] = 36
      image.data[offset + 1] = 104
      image.data[offset + 2] = 158
    } else {
      const country = COUNTRIES[countryIndex - 1]
      const inView = !continent || country?.continent === continent
      const known = country ? found.has(country.id) : false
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
  ctx.putImageData(image, 0, 0)
  for (const country of COUNTRIES) {
    if (continent && country.continent !== continent) continue
    const x = ((country.lon + 180) / 360) * COUNTRY_MAP_WIDTH
    const y = ((90 - country.lat) / 180) * COUNTRY_MAP_HEIGHT
    ctx.fillStyle = found.has(country.id) ? '#f0c14a' : '#2a2118'
    ctx.fillRect(Math.floor(x), Math.floor(y), 2, 2)
  }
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
      <p className="passport-lead">A country is discovered the first time you answer it correctly.</p>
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
        <h2>Discovered</h2>
        <ul className="passport-list passport-flags">
          {COUNTRIES.filter((country) => found.has(country.id)).map((country) => (
            <li key={country.id}>
              {country.flag} {country.name}
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
