const distanceFormat = new Intl.NumberFormat('en-US')

export function formatDistance(kilometers: number) {
  return `${distanceFormat.format(kilometers)} km`
}

export function formatClock(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes}:${rest.toString().padStart(2, '0')}`
}
