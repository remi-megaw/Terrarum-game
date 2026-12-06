/** One glow per major city, spaced across each continent. */
const CITIES: readonly { lat: number; lon: number }[] = [
  { lat: 40.7, lon: -74 },
  { lat: 34.05, lon: -118.25 },
  { lat: 19.4, lon: -99.1 },
  { lat: -23.55, lon: -46.63 },
  { lat: -34.6, lon: -58.4 },
  { lat: 51.5, lon: -0.12 },
  { lat: 55.75, lon: 37.62 },
  { lat: 30.04, lon: 31.24 },
  { lat: 6.45, lon: 3.4 },
  { lat: -26.2, lon: 28.05 },
  { lat: 28.6, lon: 77.2 },
  { lat: 31.23, lon: 121.47 },
  { lat: 35.68, lon: 139.69 },
  { lat: -33.87, lon: 151.21 },
]

const WIDTH = 1024
const HEIGHT = 512

function blot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  const glow = ctx.createRadialGradient(x, y, radius * 0.15, x, y, radius)
  glow.addColorStop(0, 'rgba(255, 236, 200, 0.55)')
  glow.addColorStop(0.4, 'rgba(255, 176, 90, 0.16)')
  glow.addColorStop(1, 'rgba(255, 150, 60, 0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

export function paintCityLights() {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  ctx.clearRect(0, 0, WIDTH, HEIGHT)
  ctx.globalCompositeOperation = 'lighter'
  for (const city of CITIES) {
    const x = ((city.lon + 180) / 360) * WIDTH
    const y = ((90 - city.lat) / 180) * HEIGHT
    const radius = 11
    blot(ctx, x, y, radius)
    if (x < radius) blot(ctx, x + WIDTH, y, radius)
    if (x > WIDTH - radius) blot(ctx, x - WIDTH, y, radius)
  }
  return canvas
}
