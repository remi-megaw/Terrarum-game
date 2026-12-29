/**
 * Build the 197-country database and a Natural Earth highlight map.
 *
 *   curl -fsSL -o /tmp/countries.json https://raw.githubusercontent.com/mledoze/countries/master/countries.json
 *   curl -fsSL -o /tmp/ne_50m_admin_0_countries.geojson \
 *     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
 *   node scripts/build-countries.mjs
 *
 * Names, coordinates, population, languages, borders, currency, and landlocked
 * status come from mledoze/countries. Population figures in that dataset are not
 * individually dated. Flag colors, flag symbols, and island status are absent
 * from the source and are not invented.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const WIDTH = 720
const HEIGHT = 360
const countriesPath = process.argv[2] ?? '/tmp/countries.json'
const mapPath = process.argv[3] ?? '/tmp/ne_50m_admin_0_countries.geojson'
const populationPath = process.argv[4] ?? '/tmp/pop.csv'
const EXTRA = new Set(['PS', 'VA', 'TW', 'XK'])
const POPULATION_SOURCE =
  'World Bank population series, datasets/population, latest year present for that country code. Countries absent from that series have a null population.'

function parsePopulation(csv) {
  const latest = new Map()
  for (const line of csv.trim().split('\n').slice(1)) {
    if (!line) continue
    let code
    let year
    let value
    if (line.startsWith('"')) {
      const end = line.indexOf('"', 1)
      const rest = line.slice(end + 2).split(',')
      code = rest[0]
      year = Number(rest[1])
      value = Number(rest[2])
    } else {
      const rest = line.split(',')
      code = rest[1]
      year = Number(rest[2])
      value = Number(rest[3])
    }
    if (!code || !Number.isFinite(year) || !Number.isFinite(value)) continue
    const previous = latest.get(code)
    if (!previous || year > previous.year) latest.set(code, { year, value })
  }
  return latest
}

const population = parsePopulation(readFileSync(populationPath, 'utf8'))
const raw = JSON.parse(readFileSync(countriesPath, 'utf8'))
const selected = raw.filter((country) => country.unMember || EXTRA.has(country.cca2))
if (selected.length !== 197) {
  throw new Error(`Expected 197 countries, found ${selected.length}`)
}

const byCca3 = new Map(raw.map((country) => [country.cca3, country]))

function continentOf(country) {
  if (country.region === 'Africa') return 'Africa'
  if (country.region === 'Europe') return 'Europe'
  if (country.region === 'Asia') return 'Asia'
  if (country.region === 'Oceania') return 'Oceania'
  if (country.region === 'Antarctic') return 'Antarctica'
  if (country.region === 'Americas') {
    return country.subregion === 'South America' ? 'South America' : 'North America'
  }
  throw new Error(`No continent for ${country.cca3}`)
}

function unique(values) {
  return [...new Set(values.filter((value) => value && value.trim()))]
}

const countries = selected
  .map((country) => {
    const borders = (country.borders ?? []).map((code) => {
      const neighbor = byCca3.get(code)
      return {
        id: code,
        name: neighbor?.name.common ?? code,
      }
    })
    const currency = Object.values(country.currencies ?? {})[0]
    const populationRow = population.get(country.cca3)
    return {
      id: country.cca3,
      cca2: country.cca2,
      name: country.name.common,
      officialName: country.name.official,
      aliases: unique(country.altSpellings ?? []),
      flag: country.flag,
      continent: continentOf(country),
      lat: country.latlng[0],
      lon: country.latlng[1],
      capital: country.capital?.[0] ?? null,
      population: populationRow ? Math.round(populationRow.value) : null,
      populationYear: populationRow ? populationRow.year : null,
      populationSource: POPULATION_SOURCE,
      languages: unique(Object.values(country.languages ?? {})),
      borders,
      currency: currency?.name ?? null,
      landlocked: country.landlocked === true,
      unMember: country.unMember === true && country.cca2 !== 'VA',
      island: null,
      flagColors: null,
      flagSymbols: null,
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

const indexByIso = new Map(countries.map((country, index) => [country.id, index + 1]))
indexByIso.set('KOS', indexByIso.get('UNK') ?? 0)
// Natural Earth uses SDS for South Sudan and SAH for Western Sahara.
indexByIso.set('SDS', indexByIso.get('SSD') ?? 0)
indexByIso.set('SAH', indexByIso.get('MAR') ?? 0)
// Greenland is not a playable country. Paint it as Denmark, matching gameplay.
indexByIso.set('GRL', indexByIso.get('DNK') ?? 0)

const grid = new Uint8Array(WIDTH * HEIGHT)

function lonToX(lon) {
  return ((lon + 180) / 360) * WIDTH
}
function latToY(lat) {
  return ((90 - lat) / 180) * HEIGHT
}
function drawEdge(spans, x0, y0, x1, y1) {
  if (y0 === y1) return
  if (y0 > y1) {
    ;[x0, x1] = [x1, x0]
    ;[y0, y1] = [y1, y0]
  }
  const yStart = Math.max(0, Math.ceil(y0 - 0.5))
  const yEnd = Math.min(HEIGHT - 1, Math.floor(y1 - 0.5))
  for (let y = yStart; y <= yEnd; y += 1) {
    const sampleY = y + 0.5
    if (sampleY < y0 || sampleY >= y1) continue
    const x = x0 + ((sampleY - y0) / (y1 - y0)) * (x1 - x0)
    if (x < -2 || x > WIDTH + 2) continue
    spans[y].push(x)
  }
}
function addRing(spans, ring) {
  for (let index = 0; index < ring.length - 1; index += 1) {
    const [lon0, lat0] = ring[index]
    const [lon1, lat1] = ring[index + 1]
    if (Math.abs(lon1 - lon0) > 180) continue
    drawEdge(spans, lonToX(lon0), latToY(lat0), lonToX(lon1), latToY(lat1))
  }
}
function fillRings(rings, value) {
  const spans = Array.from({ length: HEIGHT }, () => [])
  for (const ring of rings) addRing(spans, ring)
  for (let y = 0; y < HEIGHT; y += 1) {
    const xs = spans[y]
    if (xs.length < 2) continue
    xs.sort((a, b) => a - b)
    const count = xs.length - (xs.length % 2)
    const lat = 90 - (y + 0.5) * (180 / HEIGHT)
    for (let index = 0; index < count; index += 2) {
      const start = Math.max(0, Math.ceil(xs[index] - 1e-6))
      const end = Math.min(WIDTH - 1, Math.floor(xs[index + 1] - 1e-6))
      if (end - start > WIDTH * 0.72 && lat > -70 && lat < 75) continue
      for (let x = start; x <= end; x += 1) grid[y * WIDTH + x] = value
    }
  }
}

const geo = JSON.parse(readFileSync(mapPath, 'utf8'))
let painted = 0
for (const feature of geo.features) {
  const iso = feature.properties?.ADM0_A3
  const value = indexByIso.get(iso) ?? 0
  if (!value) continue
  painted += 1
  const geometry = feature.geometry
  const polygons =
    geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.type === 'MultiPolygon' ? geometry.coordinates : []
  for (const polygon of polygons) fillRings(polygon, value)
}

const countrySource = `// Generated by scripts/build-countries.mjs
// Country facts: mledoze/countries. Map: Natural Earth 50m admin-0 countries, public domain.
// island, flagColors, and flagSymbols are null because that source does not provide them.

export type ContinentName =
  | 'Africa'
  | 'Antarctica'
  | 'Asia'
  | 'Europe'
  | 'North America'
  | 'Oceania'
  | 'South America'

export type CountryBorder = { id: string; name: string }

export type Country = {
  id: string
  cca2: string
  name: string
  officialName: string
  aliases: string[]
  flag: string
  continent: ContinentName
  lat: number
  lon: number
  capital: string | null
  population: number | null
  populationYear: number | null
  populationSource: string
  languages: string[]
  borders: CountryBorder[]
  currency: string | null
  landlocked: boolean
  unMember: boolean
  island: null
  flagColors: null
  flagSymbols: null
}

export const COUNTRY_COUNT = ${countries.length}

export const COUNTRIES: readonly Country[] = ${JSON.stringify(countries)}
`

const mapSource = `// Generated by scripts/build-countries.mjs
// ${WIDTH} by ${HEIGHT} row-major country indexes into COUNTRIES, 0 = no country.

export const COUNTRY_MAP_WIDTH = ${WIDTH}
export const COUNTRY_MAP_HEIGHT = ${HEIGHT}

const COUNTRY_MAP_TEXT = '${Buffer.from(grid).toString('base64')}'

export const COUNTRY_MAP = Uint8Array.from(atob(COUNTRY_MAP_TEXT), (char) => char.charCodeAt(0))
`

writeFileSync(new URL('../src/data/countries.ts', import.meta.url), countrySource)
writeFileSync(new URL('../src/data/countryMap.ts', import.meta.url), mapSource)
console.log(`Wrote ${countries.length} countries, painted ${painted} map features`)
