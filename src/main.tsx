import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/pixelify-sans/400.css'
import { toneAudio } from './audio/tones.ts'
import App from './App.tsx'
import { loadSave } from './game/storage.ts'
import './index.css'

const saved = loadSave()
const music = toneAudio()
music.setMuted(saved.muted)
music.setVolume(saved.musicVolume)
music.unlock()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
