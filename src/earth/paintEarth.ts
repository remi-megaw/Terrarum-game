import { paintEquirectBorders, strokeBorders } from './borderLines.ts'
import { isLand } from './landMask.ts'
import type { ThemeName } from '../types.ts'

export const EARTH_SIZE = 300
export const EARTH_SPIN_MS = 80000

const MAP_WIDTH = 2048
const MAP_HEIGHT = 1024

const OCEAN = 0
const SHALLOW = 1
const GRASS = 2
const GRASS_SHADE = 3
const FOREST = 4
const FOREST_DEEP = 5
const FOREST_LIGHT = 6
const SAND = 7
const SAND_SHADE = 8
const SAND_LIGHT = 9
const TUNDRA = 10
const MOUNTAIN = 11
const MOUNTAIN_SHADE = 12
const MOUNTAIN_LIGHT = 13
const ICE = 14
const OCEAN_DEEP = 15
const OCEAN_MID = 16
const SHELF = 17

type RGB = readonly [number, number, number]

const OUTLINE: Record<ThemeName, RGB> = {
  day: [16, 44, 68],
  night: [8, 16, 32],
}

const DAY: RGB[] = [
  [18, 86, 142],
  [118, 206, 198],
  [92, 158, 62],
  [70, 132, 48],
  [36, 112, 46],
  [22, 78, 34],
  [58, 142, 58],
  [214, 176, 96],
  [186, 142, 68],
  [232, 202, 128],
  [176, 180, 132],
  [122, 86, 64],
  [84, 58, 44],
  [176, 146, 116],
  [226, 236, 240],
  [8, 46, 96],
  [28, 112, 164],
  [56, 168, 182],
]

function nighten(color: RGB): RGB {
  return [
    Math.round(color[0] * 0.46 + 8),
    Math.round(color[1] * 0.46 + 10),
    Math.round(color[2] * 0.5 + 16),
  ]
}

const NIGHT: RGB[] = DAY.map(nighten)

let terrainMap: Uint8Array | null = null
let frame: ImageData | null = null

function hash(x: number, y: number) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295
}

function valueNoise(x: number, y: number) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = x - x0
  const fy = y - y0
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const a = hash(x0, y0)
  const b = hash(x0 + 1, y0)
  const c = hash(x0, y0 + 1)
  const d = hash(x0 + 1, y0 + 1)
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}

function blob(lat: number, lon: number, lat0: number, lon0: number, ry: number, rx: number) {
  let dlon = lon - lon0
  if (dlon > 180) dlon -= 360
  if (dlon < -180) dlon += 360
  const dx = dlon / rx
  const dy = (lat - lat0) / ry
  return Math.max(0, 1 - dx * dx - dy * dy)
}

function rangeStrength(
  lat: number,
  lon: number,
  lat0: number,
  lon0: number,
  lat1: number,
  lon1: number,
  half: number,
) {
  const scale = Math.max(0.35, Math.cos((((lat0 + lat1) / 2) * Math.PI) / 180))
  const ax = lon0 * scale
  const ay = lat0
  const bx = lon1 * scale
  const by = lat1
  const px = lon * scale
  const py = lat
  const abx = bx - ax
  const aby = by - ay
  const length = abx * abx + aby * aby || 1
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / length))
  return Math.max(0, 1 - Math.hypot(px - (ax + abx * t), py - (ay + aby * t)) / half)
}

const COAST_STEPS = [0.35, 0.8, 1.5, 2.8, 4.6]

function coastBand(lon: number, lat: number) {
  for (let index = 0; index < COAST_STEPS.length; index += 1) {
    const step = COAST_STEPS[index]
    if (
      isLand(lon + step, lat) ||
      isLand(lon - step, lat) ||
      isLand(lon, lat + step) ||
      isLand(lon, lat - step) ||
      isLand(lon + step, lat + step * 0.6) ||
      isLand(lon - step, lat - step * 0.6)
    ) {
      return index
    }
  }
  return COAST_STEPS.length
}

function waterTone(lon: number, lat: number) {
  const band = coastBand(lon, lat)
  const swell = valueNoise(lon / 18, lat / 11)
  const ripple = valueNoise(lon / 5.5 + 4, lat / 3.4)
  if (band === 0) return ripple > 0.58 ? SHALLOW : SHELF
  if (band === 1) return ripple > 0.74 ? SHALLOW : SHELF
  if (band === 2) return swell > 0.62 ? OCEAN_MID : OCEAN
  if (band <= 4) return swell > 0.78 ? OCEAN_MID : OCEAN
  return swell < 0.38 ? OCEAN_DEEP : OCEAN
}

function sandTone(lon: number, lat: number) {
  const dune = valueNoise(lon / 5 + lat / 9, lat / 2.4)
  const grain = valueNoise(lon / 1.8, lat / 1.6)
  if (grain > 0.7) return SAND_LIGHT
  if (dune < 0.4) return SAND_SHADE
  return SAND
}

function forestTone(lon: number, lat: number) {
  const canopy = valueNoise(lon / 2.6, lat / 2.2)
  const clump = valueNoise(lon / 1.5 + 6, lat / 1.4)
  if (clump > 0.68) return FOREST_DEEP
  if (canopy > 0.62) return FOREST_LIGHT
  return FOREST
}

function mountainTone(lon: number, lat: number) {
  const ridge = 1 - Math.abs(valueNoise(lon / 1.8, lat / 1.3) * 2 - 1)
  if (ridge > 0.78) return MOUNTAIN_LIGHT
  if (ridge < 0.58) return MOUNTAIN_SHADE
  return MOUNTAIN
}

const BORDER_INK: Record<ThemeName, RGB> = {
  day: [48, 36, 26],
  night: [214, 198, 160],
}

function classify(lat: number, lon: number) {
  if (!isLand(lon, lat)) return waterTone(lon, lat)

  const detail = valueNoise(lon / 3.2, lat / 2.6)
  if (lat < -58 || lat > 66 + (detail - 0.5) * 12) return ICE

  const peaks = Math.max(
    rangeStrength(lat, lon, 8, -76, -42, -72, 0.72),
    rangeStrength(lat, lon, 58, -136, 36, -106, 0.78),
    rangeStrength(lat, lon, 35, 74, 28, 97, 0.48),
    rangeStrength(lat, lon, 46.4, 6, 46.2, 14, 0.38),
    rangeStrength(lat, lon, 32, -6, 31, 8, 0.4),
    rangeStrength(lat, lon, 4, 29, -4, 36, 0.55),
    rangeStrength(lat, lon, 40, 44, 43, 48, 0.42),
    rangeStrength(lat, lon, 62, 58, 66, 64, 0.55),
  )
  const ridge = 1 - Math.abs(valueNoise(lon / 1.4 + 3, lat / 1.1) * 2 - 1)
  if (peaks > 0.62 && ridge > 0.7) return mountainTone(lon, lat)

  const dry =
    blob(lat, lon, 23, 8, 8, 20) * 1.1 +
    blob(lat, lon, 24, 45, 6, 11) +
    blob(lat, lon, -25, 134, 6, 11) +
    blob(lat, lon, 42, 102, 4, 12) * 0.7 +
    blob(lat, lon, -24, 21, 4, 6) * 0.65 +
    blob(lat, lon, -23, -69, 8, 1.8) * 0.75 +
    blob(lat, lon, 34, -112, 3.5, 5) * 0.6
  if (dry > 0.58 || (dry > 0.3 && detail > 0.6)) return sandTone(lon, lat)
  if (lat > 54 + (detail - 0.5) * 14) return TUNDRA

  const woods =
    blob(lat, lon, -5, -62, 11, 14) +
    blob(lat, lon, 0, 18, 6, 9) +
    blob(lat, lon, 4, 102, 6, 11) +
    blob(lat, lon, 15, 98, 6, 10) * 0.55 +
    blob(lat, lon, 49, 12, 6, 16) * 0.3
  const leafy = valueNoise(lon / 2.4 + 11, lat / 2.1)
  if (woods > 0.7 || (woods > 0.18 && leafy > 0.5)) return forestTone(lon, lat)
  return valueNoise(lon / 4, lat / 3) > 0.67 ? GRASS_SHADE : GRASS
}

function terrainIndexMap() {
  if (terrainMap) return terrainMap
  const map = new Uint8Array(MAP_WIDTH * MAP_HEIGHT)
  for (let y = 0; y < MAP_HEIGHT; y += 1) {
    const lat = 90 - ((y + 0.5) * 180) / MAP_HEIGHT
    for (let x = 0; x < MAP_WIDTH; x += 1) {
      const lon = -180 + ((x + 0.5) * 360) / MAP_WIDTH
      map[y * MAP_WIDTH + x] = classify(lat, lon)
    }
  }
  terrainMap = map
  return map
}

function write(data: Uint8ClampedArray, index: number, color: RGB) {
  data[index] = color[0]
  data[index + 1] = color[1]
  data[index + 2] = color[2]
  data[index + 3] = 255
}

export function paintEarth(ctx: CanvasRenderingContext2D, theme: ThemeName, rotation: number) {
  const size = EARTH_SIZE
  const radius = 142
  const center = (size - 1) / 2
  const palette = theme === 'day' ? DAY : NIGHT
  const map = terrainIndexMap()
  if (!frame || frame.width !== size) frame = ctx.createImageData(size, size)
  const data = frame.data
  data.fill(0)

  for (let y = 0; y < size; y += 1) {
    const dy = y - center
    for (let x = 0; x < size; x += 1) {
      const dx = x - center
      const dist = Math.hypot(dx, dy)
      const index = (y * size + x) * 4
      if (dist > radius + 1.7) continue
      if (dist > radius) {
        write(data, index, OUTLINE[theme])
        continue
      }

      const z = Math.sqrt(radius * radius - dist * dist)
      const lat = (Math.asin(-dy / radius) * 180) / Math.PI
      let lon = (Math.atan2(dx, z) * 180) / Math.PI + rotation
      lon = ((lon + 180) % 360 + 360) % 360 - 180
      const wrapped = ((lon + 180) % 360 + 360) % 360
      const mapX = Math.min(MAP_WIDTH - 1, Math.floor((wrapped / 360) * MAP_WIDTH))
      const mapY = Math.min(MAP_HEIGHT - 1, Math.floor(((90 - lat) / 180) * MAP_HEIGHT))
      write(data, index, palette[map[mapY * MAP_WIDTH + mapX] ?? OCEAN])
    }
  }

  strokeBorders(data, size, radius, center, rotation, BORDER_INK[theme], isLand)
  ctx.putImageData(frame, 0, 0)
}

export function paintEquirectCanvas(theme: ThemeName) {
  const canvas = document.createElement('canvas')
  canvas.width = MAP_WIDTH
  canvas.height = MAP_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const image = ctx.createImageData(MAP_WIDTH, MAP_HEIGHT)
  const map = terrainIndexMap()
  const palette = theme === 'day' ? DAY : NIGHT
  for (let index = 0; index < map.length; index += 1) {
    const color = palette[map[index] ?? OCEAN] ?? palette[OCEAN]
    const offset = index * 4
    image.data[offset] = color[0]
    image.data[offset + 1] = color[1]
    image.data[offset + 2] = color[2]
    image.data[offset + 3] = 255
  }
  paintEquirectBorders(image.data, MAP_WIDTH, MAP_HEIGHT, BORDER_INK[theme], isLand)
  ctx.putImageData(image, 0, 0)
  return canvas
}
