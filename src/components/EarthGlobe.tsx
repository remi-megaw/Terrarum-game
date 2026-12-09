import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { createFleet } from '../earth/craft.ts'
import { paintCityLights } from '../earth/cityLights.ts'
import { paintEquirectCanvas } from '../earth/paintEarth.ts'
import type { ThemeName } from '../types.ts'
import { paintCountryHighlight } from '../earth/countryHighlight.ts'

export type GeoPoint = { lat: number; lon: number; countryId: string }

export type Rush = { token: number; tier: number }

type EarthGlobeProps = {
  animate: boolean
  theme: ThemeName
  locked: boolean
  showControls?: boolean
  rush: Rush | null
  marker: GeoPoint | null
  onRushDone: (token: number) => void
}

const DEFAULT_ZOOM = 4.55
const MIN_ZOOM = 1.58
const MAX_ZOOM = 6.4
const HOME_LON = 18
const SPIN = [3, 6, 10, 16, 28]
const RUSH_SECONDS = [0.85, 1.05, 1.2, 1.4, 2.5]
const ORBIT_ZOOM = 13.4

function yawForLon(lon: number) {
  return -Math.PI / 2 - (lon * Math.PI) / 180
}

export function EarthGlobe({
  animate,
  theme,
  locked,
  showControls = true,
  rush,
  marker,
  onRushDone,
}: EarthGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const craftRef = useRef<HTMLCanvasElement>(null)
  const propsRef = useRef({ animate, theme, locked, rush, marker, onRushDone })
  propsRef.current = { animate, theme, locked, rush, marker, onRushDone }
  const applyTheme = useRef<(next: ThemeName) => void>(() => {})

  useEffect(() => {
    const canvas = canvasRef.current
    const craftCanvas = craftRef.current
    if (!canvas || !craftCanvas) return
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true })
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20)
    camera.position.z = DEFAULT_ZOOM

    const globe = new THREE.Group()
    scene.add(globe)
    const geometry = new THREE.SphereGeometry(1, 64, 48)
    const material = new THREE.MeshLambertMaterial({ color: 0xffffff })
    const earth = new THREE.Mesh(geometry, material)
    globe.add(earth)
    const atmosphereMaterial = new THREE.MeshBasicMaterial({
      color: 0x9fd4ee,
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide,
      depthWrite: false,
    })
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(1.035, 64, 48), atmosphereMaterial))
    const lightsTexture = new THREE.CanvasTexture(paintCityLights())
    lightsTexture.magFilter = THREE.LinearFilter
    lightsTexture.minFilter = THREE.LinearFilter
    lightsTexture.colorSpace = THREE.SRGBColorSpace
    lightsTexture.needsUpdate = true
    const lightsMaterial = new THREE.MeshBasicMaterial({
      map: lightsTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const lights = new THREE.Mesh(new THREE.SphereGeometry(1.008, 64, 48), lightsMaterial)
    lights.visible = false
    globe.add(lights)

    const ambient = new THREE.AmbientLight(0xffffff, 0.86)
    const sun = new THREE.DirectionalLight(0xfff4e0, 0.28)
    sun.position.set(-2, 0.6, 2.2)
    scene.add(ambient, sun)

    const earthTexture = new THREE.CanvasTexture(paintEquirectCanvas('day'))
    earthTexture.magFilter = THREE.NearestFilter
    earthTexture.minFilter = THREE.NearestFilter
    earthTexture.colorSpace = THREE.SRGBColorSpace
    earthTexture.needsUpdate = true
    material.map = earthTexture

    const craftRenderer = new THREE.WebGLRenderer({ canvas: craftCanvas, antialias: false, alpha: true })
    craftRenderer.setClearColor(0x000000, 0)
    craftRenderer.outputColorSpace = THREE.SRGBColorSpace
    const craftScene = new THREE.Scene()
    const craftHalf = Math.atan(Math.tan((32 * Math.PI) / 360) * 1.72)
    const craftCamera = new THREE.PerspectiveCamera((craftHalf * 180) / Math.PI, 1, 0.1, 40)
    craftCamera.position.z = DEFAULT_ZOOM
    const craftAmbient = new THREE.AmbientLight(0xffffff, 0.92)
    const craftSun = new THREE.DirectionalLight(0xfff4e0, 0.4)
    craftSun.position.set(-2, 0.6, 2.2)
    craftScene.add(craftAmbient, craftSun)
    const fleet = createFleet(craftScene)

    let baseMap = paintEquirectCanvas(propsRef.current.theme)
    const composite = document.createElement('canvas')
    composite.width = baseMap.width
    composite.height = baseMap.height
    const compositeCtx = composite.getContext('2d')
    earthTexture.image = baseMap

    const paintTheme = (next: ThemeName) => {
      baseMap = paintEquirectCanvas(next)
      if (earthTexture.image !== composite) {
        earthTexture.image = baseMap
        earthTexture.needsUpdate = true
      }
      const night = next === 'night'
      lights.visible = night
      atmosphereMaterial.color.set(night ? 0x9eb0d4 : 0x9fd4ee)
      atmosphereMaterial.opacity = night ? 0.12 : 0.16
      ambient.intensity = night ? 0.82 : 0.86
      sun.intensity = night ? 0.18 : 0.28
      sun.color.set(night ? 0xd5def2 : 0xfff4e0)
      craftAmbient.intensity = night ? 0.9 : 0.92
      craftSun.intensity = night ? 0.28 : 0.4
      craftSun.color.set(night ? 0xd5def2 : 0xfff4e0)
    }
    applyTheme.current = paintTheme
    paintTheme(propsRef.current.theme)

    const highlightCanvas = document.createElement('canvas')
    highlightCanvas.width = baseMap.width
    highlightCanvas.height = baseMap.height
    let shownCountry = ''

    globe.rotation.y = yawForLon(HOME_LON)
    let targetPitch = 0
    let targetYaw = globe.rotation.y
    let targetZoom = DEFAULT_ZOOM
    let focusing = false
    let rushToken = -1
    let finishedToken = -1
    let rushStart = 0
    let rushSeconds = 1.1
    let rushTier = 0
    let spinRate = 1
    let savedZoom = DEFAULT_ZOOM
    const smoothstep = (value: number) => {
      const t = Math.min(1, Math.max(0, value))
      return t * t * (3 - 2 * t)
    }
    const pointers = new Map<number, { x: number; y: number }>()
    let pinchDistance = 0
    let dragging = false

    const placeMarker = (point: GeoPoint | null, now: number, animate: boolean) => {
      if (!compositeCtx) return
      if (!point) {
        if (shownCountry) {
          shownCountry = ''
          earthTexture.image = baseMap
          earthTexture.needsUpdate = true
        }
        return
      }
      if (shownCountry !== point.countryId) {
        paintCountryHighlight(highlightCanvas, point.countryId)
        shownCountry = point.countryId
      }
      const alpha = animate ? 0.72 + Math.sin(now / 170) * 0.24 : 0.9
      compositeCtx.globalAlpha = 1
      compositeCtx.drawImage(baseMap, 0, 0)
      compositeCtx.globalAlpha = alpha
      compositeCtx.drawImage(highlightCanvas, 0, 0)
      compositeCtx.globalAlpha = 1
      if (earthTexture.image !== composite) earthTexture.image = composite
      earthTexture.needsUpdate = true
    }

    let appliedWidth = 0
    let appliedHeight = 0
    const resize = () => {
      const width = Math.round(canvas.clientWidth || 300)
      const height = Math.round(canvas.clientHeight || 300)
      if (width === appliedWidth && height === appliedHeight) return
      appliedWidth = width
      appliedHeight = height
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / Math.max(1, height)
      camera.updateProjectionMatrix()
      const craftWidth = Math.round(craftCanvas.clientWidth || width)
      const craftHeight = Math.round(craftCanvas.clientHeight || height)
      craftRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      craftRenderer.setSize(craftWidth, craftHeight, false)
      craftCamera.aspect = craftWidth / Math.max(1, craftHeight)
      craftCamera.updateProjectionMatrix()
      renderer.render(scene, camera)
      craftRenderer.render(craftScene, craftCamera)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    const onWheel = (event: WheelEvent) => {
      if (propsRef.current.locked) return
      event.preventDefault()
      targetZoom = THREE.MathUtils.clamp(targetZoom + event.deltaY * 0.004, MIN_ZOOM, MAX_ZOOM)
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })

    const pointerDown = (event: PointerEvent) => {
      if (propsRef.current.locked) return
      canvas.setPointerCapture(event.pointerId)
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      dragging = true
      focusing = false
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()]
        pinchDistance = Math.hypot(a.x - b.x, a.y - b.y)
      }
    }
    const pointerMove = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId)
      if (!previous || propsRef.current.locked) return
      const next = { x: event.clientX, y: event.clientY }
      pointers.set(event.pointerId, next)
      if (pointers.size >= 2) {
        const [a, b] = [...pointers.values()]
        const distance = Math.hypot(a.x - b.x, a.y - b.y)
        if (pinchDistance > 0) {
          targetZoom = THREE.MathUtils.clamp(targetZoom * (pinchDistance / distance), MIN_ZOOM, MAX_ZOOM)
        }
        pinchDistance = distance
        return
      }
      const dx = next.x - previous.x
      const dy = next.y - previous.y
      globe.rotation.y += dx * 0.008
      globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + dy * 0.006, -0.9, 0.9)
      targetYaw = globe.rotation.y
      targetPitch = globe.rotation.x
    }
    const pointerUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId)
      if (pointers.size < 2) pinchDistance = 0
      if (pointers.size === 0) dragging = false
    }
    canvas.addEventListener('pointerdown', pointerDown)
    canvas.addEventListener('pointermove', pointerMove)
    canvas.addEventListener('pointerup', pointerUp)
    canvas.addEventListener('pointercancel', pointerUp)

    let frame = 0
    let last = performance.now()
    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const props = propsRef.current
      placeMarker(props.marker, now, props.animate)

      if (props.rush && props.rush.token !== rushToken && props.rush.token !== finishedToken) {
        rushToken = props.rush.token
        rushStart = now
        rushTier = props.rush.tier
        rushSeconds = props.animate ? (RUSH_SECONDS[rushTier] ?? 1.2) : 0.35
        savedZoom = targetZoom
      }

      const elapsed = (now - rushStart) / 1000
      const rushActive = props.rush != null && props.rush.token === rushToken && props.animate
      const peak = SPIN[rushTier] ?? 1
      const rise = 0.45
      const settle = 1.5 + rushTier * 0.4
      let desiredSpin = 1
      if (rushActive) {
        if (elapsed < rise) desiredSpin = 1 + (peak - 1) * smoothstep(elapsed / rise)
        else if (elapsed < rushSeconds) desiredSpin = peak
        else if (elapsed < rushSeconds + settle) {
          desiredSpin = peak + (1 - peak) * smoothstep((elapsed - rushSeconds) / settle)
        }
      }
      spinRate += (desiredSpin - spinRate) * Math.min(1, dt * 2.4)
      if (props.animate && !dragging) {
        globe.rotation.y += dt * ((Math.PI * 2) / 80) * spinRate
        targetYaw = globe.rotation.y
      }
      const viewRadius = Math.tan((32 * Math.PI) / 360) * camera.position.z
      fleet.update(rushActive ? { tier: rushTier, token: rushToken } : null, dt, now, viewRadius)

      if (focusing) {
        globe.rotation.y += (targetYaw - globe.rotation.y) * Math.min(1, dt * 3)
        globe.rotation.x += (targetPitch - globe.rotation.x) * Math.min(1, dt * 3)
      }

      if (rushTier >= 4 && rushStart > 0 && props.animate) {
        const settle = 1.5 + rushTier * 0.4
        if (props.rush?.token === rushToken && elapsed < rushSeconds) {
          targetZoom = savedZoom + (ORBIT_ZOOM - savedZoom) * Math.sin((elapsed / rushSeconds) * Math.PI)
        } else if (elapsed < rushSeconds + settle) {
          targetZoom = savedZoom
        }
      }
      camera.position.z += (targetZoom - camera.position.z) * Math.min(1, dt * 4)

      if (props.rush?.token === rushToken && finishedToken !== rushToken) {
        const t = rushSeconds <= 0 ? 1 : Math.min(1, (now - rushStart) / (rushSeconds * 1000))
        if (t >= 1) {
          finishedToken = rushToken
          targetZoom = savedZoom
          props.onRushDone(rushToken)
        }
      }

      craftCamera.position.z = camera.position.z
      renderer.render(scene, camera)
      craftRenderer.render(craftScene, craftCamera)
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)

    const root = canvas.parentElement?.parentElement
    const zoom = (direction: number) => {
      if (propsRef.current.locked) return
      targetZoom = THREE.MathUtils.clamp(targetZoom + direction * 1.4, MIN_ZOOM, MAX_ZOOM)
    }
    const reset = () => {
      if (propsRef.current.locked) return
      targetYaw = yawForLon(HOME_LON)
      targetPitch = 0
      targetZoom = DEFAULT_ZOOM
      focusing = true
      window.setTimeout(() => {
        focusing = false
      }, 700)
    }
    const onClick = (event: Event) => {
      const target = event.target
      if (!(target instanceof HTMLButtonElement)) return
      const action = target.dataset.earth
      if (action === 'in') zoom(-0.28)
      if (action === 'out') zoom(0.28)
      if (action === 'reset') reset()
    }
    root?.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('wheel', onWheel)
      canvas.removeEventListener('pointerdown', pointerDown)
      canvas.removeEventListener('pointermove', pointerMove)
      canvas.removeEventListener('pointerup', pointerUp)
      canvas.removeEventListener('pointercancel', pointerUp)
      root?.removeEventListener('click', onClick)
      applyTheme.current = () => {}
      earthTexture.dispose()
      lightsTexture.dispose()
      lightsMaterial.dispose()
      fleet.dispose()
      craftRenderer.dispose()
      geometry.dispose()
      material.dispose()
      atmosphereMaterial.dispose()
      renderer.dispose()
    }
  }, [])

  useEffect(() => {
    applyTheme.current(theme)
  }, [theme])

  return (
    <div className="earth-slot">
      <div className="earth-frame">
        <div className="earth">
          <canvas ref={canvasRef} aria-label="Rotating pixel Earth. Drag to turn, scroll or pinch to zoom." />
        </div>
        <canvas ref={craftRef} className="craft-layer" aria-hidden="true" />
        {showControls ? (
          <div className="earth-controls">
            <button type="button" className="pixel-button earth-button" data-earth="in" aria-label="Zoom in" disabled={locked}>
              +
            </button>
            <button type="button" className="pixel-button earth-button" data-earth="out" aria-label="Zoom out" disabled={locked}>
              -
            </button>
            <button type="button" className="pixel-button earth-button" data-earth="reset" aria-label="Reset view" disabled={locked}>
              O
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
