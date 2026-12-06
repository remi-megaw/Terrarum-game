const NOTES = [392, 523.25, 659.25, 783.99, 1046.5, 1318.5] as const

export type RewardAudio = {
  unlock: () => void
  setMuted: (muted: boolean) => void
  setVolume: (volume: number) => void
  chime: (rarityIndex: number) => void
  wind: (rarityIndex: number) => void
  terrarumChord: () => void
  wrong: () => void
  discover: () => void
  tick: () => void
  timeout: () => void
  complete: () => void
}

export function createRewardAudio(): RewardAudio {
  let context: AudioContext | null = null
  let muted = false
  let volume = 1

  const audio = () => {
    if (!context) context = new AudioContext()
    if (context.state === 'suspended') void context.resume()
    return context
  }

  const level = () => (muted ? 0 : Math.min(1, Math.max(0, volume)))

  const tone = (frequency: number, when: number, duration: number, peak: number) => {
    const ctx = audio()
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    const amount = peak * level()
    gain.gain.setValueAtTime(0.0001, when)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, amount), when + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration)
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(when)
    oscillator.stop(when + duration + 0.02)
  }

  return {
    unlock() {
      audio()
    },
    setMuted(next) {
      muted = next
    },
    setVolume(next) {
      volume = next
    },
    chime(rarityIndex) {
      const ctx = audio()
      const count = rarityIndex >= 4 ? NOTES.length : rarityIndex + 1
      for (let index = 0; index < count; index += 1) {
        tone(NOTES[index], ctx.currentTime + index * 0.095, 0.55, 0.055)
      }
    },
    wind(rarityIndex) {
      const ctx = audio()
      const duration = rarityIndex >= 4 ? 3.5 : 0.6 + rarityIndex * 0.32
      const frames = Math.max(1, Math.floor(ctx.sampleRate * duration))
      const buffer = ctx.createBuffer(1, frames, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let index = 0; index < frames; index += 1) data[index] = Math.random() * 2 - 1
      const source = ctx.createBufferSource()
      source.buffer = buffer
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.value = 0.8
      const start = ctx.currentTime
      const rise = 500 + rarityIndex * 360
      filter.frequency.setValueAtTime(240, start)
      filter.frequency.linearRampToValueAtTime(rise, start + duration * 0.42)
      filter.frequency.linearRampToValueAtTime(200, start + duration)
      const gain = ctx.createGain()
      const peak = (0.04 + rarityIndex * 0.065) * level()
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(Math.max(0.0001, peak), start + duration * 0.18)
      gain.gain.linearRampToValueAtTime(0.0001, start + duration)
      source.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)
      source.start(start)
      source.stop(start + duration + 0.02)
    },
    terrarumChord() {
      const ctx = audio()
      const chord = [523.25, 659.25, 783.99, 1046.5]
      chord.forEach((frequency, index) => {
        tone(frequency, ctx.currentTime + index * 0.12, 1.1, 0.028)
      })
    },
    wrong() {
      tone(196, audio().currentTime, 0.16, 0.04)
    },
    discover() {
      const now = audio().currentTime
      tone(523.25, now, 0.4, 0.04)
      tone(659.25, now + 0.09, 0.45, 0.035)
    },
    tick() {
      tone(783.99, audio().currentTime, 0.06, 0.03)
    },
    timeout() {
      const now = audio().currentTime
      tone(523.25, now, 0.18, 0.04)
      tone(392, now + 0.12, 0.28, 0.04)
    },
    complete() {
      const now = audio().currentTime
      NOTES.forEach((frequency, index) => tone(frequency, now + index * 0.095, 0.55, 0.05))
    },
  }
}
