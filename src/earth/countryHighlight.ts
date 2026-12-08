import { COUNTRY_SHAPES } from './countryShapes.ts'

const WIDTH = 2048
const HEIGHT = 1024

function traceRing(ctx: CanvasRenderingContext2D, ring: readonly number[]) {
  let open = false
  for (let index = 0; index < ring.length; index += 2) {
    const lon = ring[index] / 10
    const lat = ring[index + 1] / 10
    if (index > 0 && Math.abs(ring[index] - ring[index - 2]) > 1800) open = false
    const x = ((lon + 180) / 360) * WIDTH
    const y = ((90 - lat) / 180) * HEIGHT
    if (!open) {
      ctx.moveTo(x, y)
      open = true
    } else {
      ctx.lineTo(x, y)
    }
  }
  ctx.closePath()
}

export function paintCountryHighlight(canvas: HTMLCanvasElement, countryId: string) {
  if (canvas.width !== WIDTH) canvas.width = WIDTH
  if (canvas.height !== HEIGHT) canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, WIDTH, HEIGHT)
  const polygons = COUNTRY_SHAPES[countryId]
  if (!polygons) return

  let minLon = 1800
  let maxLon = -1800
  let minLat = 900
  let maxLat = -900
  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (let index = 0; index < ring.length; index += 2) {
        minLon = Math.min(minLon, ring[index])
        maxLon = Math.max(maxLon, ring[index])
        minLat = Math.min(minLat, ring[index + 1])
        maxLat = Math.max(maxLat, ring[index + 1])
      }
    }
  }
  const span = Math.max(maxLon - minLon, maxLat - minLat) / 10
  ctx.fillStyle = '#ffc83a'
  ctx.strokeStyle = '#fff4c8'
  ctx.lineJoin = 'round'
  ctx.lineWidth = span < 2 ? 16 : span < 8 ? 8 : 4
  for (const polygon of polygons) {
    ctx.beginPath()
    for (const ring of polygon) traceRing(ctx, ring)
    ctx.fill('evenodd')
    ctx.stroke()
  }
}
