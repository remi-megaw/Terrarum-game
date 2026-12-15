type AudioRegistry = { contexts: Set<AudioContext>; silence: Set<() => void> }

const registry = ((globalThis as typeof globalThis & { __terrarumAudio?: AudioRegistry }).__terrarumAudio ??= {
  contexts: new Set<AudioContext>(),
  silence: new Set<() => void>(),
})
registry.silence ??= new Set()

const NOTES = [392, 523.25, 659.25, 783.99, 1046.5]
const SCALE = [174.61, 196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 392, 440]

export type ToneAudio = {
  unlock: () => void
  startMusic: () => void
  settle: () => void
  brighten: () => void
  setMuted: (muted: boolean) => void
  setVolume: (volume: number) => void
  gust: (tier: number) => void
  correct: (tier: number) => void
  wrong: () => void
  timeout: () => void
  complete: () => void
  depart: () => void
  tap: () => void
}

export function createToneAudio(): ToneAudio {
  let context: AudioContext | null = null
  let muted = false
  let musicVolume = 1
  let settled = false
  let musicOut: GainNode | null = null
  let volumeGain: GainNode | null = null
  let melodyBus: GainNode | null = null
  let noise: AudioBuffer | null = null
  let noteTimer = 0
  let degree = 3
  let volumeConnected = false
  let musicConnected = false
  let playing = false

  const level = () => (settled ? 0.56 : 1.4)

  const rampMusic = (seconds: number) => {
    if (!musicOut || !context || muted) return
    const now = context.currentTime
    musicOut.gain.cancelScheduledValues(now)
    musicOut.gain.setValueAtTime(Math.max(musicOut.gain.value, 0.0001), now)
    musicOut.gain.linearRampToValueAtTime(level(), now + seconds)
  }

  const applyVolume = () => {
    if (!volumeGain) return
    volumeGain.gain.value = muted ? 0 : musicVolume
  }

  const ensureOutput = () => {
    const ctx = ensure()
    if (!volumeGain) {
      volumeGain = ctx.createGain()
      volumeGain.gain.value = 0
    }
    if (!muted && !volumeConnected) {
      volumeGain.connect(ctx.destination)
      volumeConnected = true
    }
    applyVolume()
    return ctx
  }

  const ensure = () => {
    if (!context) {
      context = new AudioContext()
      for (const other of registry.contexts) {
        if (other !== context) void other.close()
      }
      registry.contexts.clear()
      registry.contexts.add(context)
    }
    if (context.state === 'suspended' && !muted) void context.resume()
    return context
  }

  const holdGain = (value: number) => {
    if (!musicOut || !context) return
    const now = context.currentTime
    musicOut.gain.cancelScheduledValues(now)
    musicOut.gain.setValueAtTime(value, now)
    musicOut.gain.setValueAtTime(value, now + 0.05)
  }

  const silence = () => {
    holdGain(0)
    if (volumeGain) volumeGain.gain.value = 0
    if (!volumeGain || !volumeConnected) return
    volumeGain.disconnect()
    volumeConnected = false
  }

  const attachOutput = () => {
    ensureOutput()
    if (!musicOut || !volumeGain || musicConnected) return
    musicOut.connect(volumeGain)
    musicConnected = true
    holdGain(level())
  }

  const voice = (frequency: number, start: number, duration: number, peak: number) => {
    if (!context || !melodyBus || muted) return
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.18, duration * 0.25))
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain).connect(melodyBus)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.05)
  }

  const nextGap = () => 1.8 + Math.random() * 3.4

  const playNext = () => {
    if (!context || !melodyBus) return
    if (!muted && Math.random() > 0.22) {
      const shift = [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)] ?? 1
      degree = Math.max(0, Math.min(SCALE.length - 1, degree + shift))
      const frequency = SCALE[degree] ?? 293.66
      const duration = 2.2 + Math.random() * 2.8
      const start = context.currentTime + 0.06
      voice(frequency, start, duration, 0.02)
      if (Math.random() < 0.4) voice(frequency * 0.75, start + 0.08, duration * 0.8, 0.008)
    }
    noteTimer = window.setTimeout(playNext, nextGap() * 1000)
  }

  const stopNotes = () => {
    if (!noteTimer) return
    window.clearTimeout(noteTimer)
    noteTimer = 0
  }

  const silenceSelf = () => {
    stopNotes()
    silence()
    if (context && context.state === 'running') void context.suspend()
  }
  registry.silence.add(silenceSelf)

  const tone = (frequency: number, start: number, duration: number, peak = 0.045) => {
    if (muted || !context || !volumeGain) return
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain).connect(volumeGain)
    oscillator.start(start)
    oscillator.stop(start + duration)
  }

  const startMusic = () => {
      const ctx = ensure()
      playing = true
      if (muted) {
        silence()
        if (ctx.state === 'running') void ctx.suspend()
        return
      }
      if (ctx.state !== 'running') {
        void ctx.resume().then(() => {
          if (!muted && playing) startMusic()
        }).catch(() => {})
        return
      }
      if (!musicOut || !melodyBus) {
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 1400
        const delay = ctx.createDelay()
        delay.delayTime.value = 0.52
        const feedback = ctx.createGain()
        feedback.gain.value = 0.16
        const send = ctx.createGain()
        send.gain.value = 0.22
        musicOut = ctx.createGain()
        musicOut.gain.value = muted ? 0 : level()
        ensureOutput()
        melodyBus = ctx.createGain()
        melodyBus.connect(filter).connect(musicOut)
        melodyBus.connect(send).connect(delay)
        delay.connect(feedback).connect(delay)
        delay.connect(musicOut)
        if (!muted && volumeGain && !musicConnected) {
          musicOut.connect(volumeGain)
          musicConnected = true
        }

        const drone = ctx.createGain()
        drone.gain.value = 1
        const breath = ctx.createOscillator()
        const breathDepth = ctx.createGain()
        breath.frequency.value = 0.05
        breathDepth.gain.value = 0.004
        breath.connect(breathDepth).connect(drone.gain)
        breath.start()
        drone.connect(filter)
        for (const [frequency, peak] of [
          [146.83, 0.012],
          [220, 0.007],
          [246.94, 0.003],
        ] as const) {
          const oscillator = ctx.createOscillator()
          const gain = ctx.createGain()
          oscillator.type = 'sine'
          oscillator.frequency.value = frequency
          gain.gain.value = peak
          oscillator.connect(gain).connect(drone)
          oscillator.start()
        }
      }
      attachOutput()
      if (noteTimer) return
      playNext()
    }

  return {
    unlock() {
      const ctx = ensure()
      if (muted) return
      if (ctx.state === 'running') {
        startMusic()
        return
      }
      void ctx.resume().then(() => {
        if (!muted) startMusic()
      }).catch(() => {})
    },
    startMusic,
    settle() {
      settled = true
      rampMusic(3.5)
    },
    brighten() {
      settled = false
      rampMusic(2.5)
    },
    setVolume(volume) {
      musicVolume = Math.min(1, Math.max(0, volume))
      if (!context || muted) return
      ensureOutput()
      applyVolume()
    },
    setMuted(next) {
      muted = next
      if (next) {
        for (const stop of registry.silence) stop()
        for (const ctx of registry.contexts) {
          if (ctx.state === 'running') void ctx.suspend()
        }
        return
      }
      const resumeMusic = () => {
        if (!muted && playing) startMusic()
      }
      if (context && context.state === 'suspended') {
        void context.resume().then(resumeMusic)
        return
      }
      resumeMusic()
    },
    gust(tier) {
      if (muted) return
      const ctx = ensure()
      if (!noise) {
        noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
        const data = noise.getChannelData(0)
        for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1
      }
      const now = ctx.currentTime
      const rush = [0.85, 1.05, 1.2, 1.4, 2.5][tier] ?? 1.2
      const fade = 1.6 + tier * 0.45
      const duration = rush + fade
      const source = ctx.createBufferSource()
      source.buffer = noise
      source.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.value = 0.7
      filter.frequency.setValueAtTime(240, now)
      filter.frequency.linearRampToValueAtTime(380 + tier * 180, now + rush * 0.45)
      filter.frequency.linearRampToValueAtTime(130, now + duration)
      const gain = ctx.createGain()
      const peak = 0.025 + tier * 0.018
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(peak, now + 0.22)
      gain.gain.setValueAtTime(peak, now + rush)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
      ensureOutput()
      source.connect(filter).connect(gain).connect(volumeGain!)
      source.start(now)
      source.stop(now + duration + 0.05)
    },
    correct(tier) {
      const ctx = ensureOutput()
      tone(NOTES[Math.min(NOTES.length - 1, Math.max(0, tier))] ?? NOTES[0], ctx.currentTime, 0.22)
    },
    wrong() {
      const ctx = ensureOutput()
      tone(196, ctx.currentTime, 0.12, 0.03)
    },
    timeout() {
      const ctx = ensureOutput()
      tone(392, ctx.currentTime, 0.16, 0.03)
      tone(330, ctx.currentTime + 0.12, 0.2, 0.03)
    },
    complete() {
      const ctx = ensureOutput()
      NOTES.forEach((frequency, index) => tone(frequency, ctx.currentTime + index * 0.09, 0.28, 0.04))
    },
    depart() {
      if (muted) return
      const ctx = ensureOutput()
      const now = ctx.currentTime
      ;[293.66, 349.23, 440, 587.33].forEach((frequency, index) => tone(frequency, now + index * 0.07, 0.28, 0.07))
    },
    tap() {
      if (muted) return
      const ctx = ensureOutput()
      const now = ctx.currentTime
      if (!noise) {
        noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
        const data = noise.getChannelData(0)
        for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1
      }
      const source = ctx.createBufferSource()
      source.buffer = noise
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = 1400
      filter.Q.value = 0.8
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.05, now + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045)
      source.connect(filter).connect(gain).connect(volumeGain!)
      source.start(now)
      source.stop(now + 0.05)
      tone(740, now, 0.04, 0.028)
    },
  }
}

let shared: ToneAudio | null = null

export function toneAudio() {
  shared ??= createToneAudio()
  return shared
}
