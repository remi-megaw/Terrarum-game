import * as THREE from 'three'

const SPEED = [0.7, 0.9, 1.05, 1.35, 1.7]
const INCLINE = [0.42, 0.28, 0.12, -0.18, 0.08]
const TRAIL = ['', '', '#f4f7fb', '#d5deea', '#ff8a3d']

function lambert(color: string) {
  return new THREE.MeshLambertMaterial({ color })
}

function basic(color: string) {
  return new THREE.MeshBasicMaterial({ color })
}

function box(
  parent: { add: (mesh: object) => void },
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  material: object,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

function paperPlane() {
  const craft = new THREE.Group()
  const paper = lambert('#f4efe4')
  const fold = lambert('#d9c7a4')
  box(craft, 0.16, 0.012, 0.07, 0, 0, 0, paper)
  box(craft, 0.045, 0.02, 0.09, 0, 0.004, 0.01, fold)
  box(craft, 0.012, 0.04, 0.035, 0, 0.02, -0.03, paper)
  craft.userData.kind = 'paper'
  return craft
}

function beachPlane() {
  const craft = new THREE.Group()
  const hull = lambert('#f2c14e')
  const wing = lambert('#fff6ea')
  const pontoon = lambert('#3d8fbf')
  const dark = lambert('#2a2218')
  box(craft, 0.04, 0.04, 0.2, 0, 0, 0, hull)
  box(craft, 0.2, 0.012, 0.045, 0, 0.03, 0.01, wing)
  box(craft, 0.012, 0.045, 0.04, 0, 0.02, -0.09, hull)
  box(craft, 0.05, 0.012, 0.02, 0, 0.03, -0.09, hull)
  box(craft, 0.025, 0.016, 0.1, -0.04, -0.03, 0.01, pontoon)
  box(craft, 0.025, 0.016, 0.1, 0.04, -0.03, 0.01, pontoon)
  const prop = box(craft, 0.012, 0.07, 0.012, 0, 0, 0.11, dark)
  craft.userData.prop = prop
  craft.userData.kind = 'beach'
  return craft
}

function airliner() {
  const craft = new THREE.Group()
  const body = lambert('#f7f4ee')
  const stripe = lambert('#3d8fbf')
  const metal = lambert('#9aabb8')
  box(craft, 0.045, 0.045, 0.32, 0, 0, 0, body)
  box(craft, 0.045, 0.012, 0.22, 0, 0, 0.02, stripe)
  box(craft, 0.28, 0.014, 0.055, 0, -0.01, 0.02, body)
  box(craft, 0.028, 0.028, 0.06, -0.07, -0.03, 0.02, metal)
  box(craft, 0.028, 0.028, 0.06, 0.07, -0.03, 0.02, metal)
  box(craft, 0.012, 0.07, 0.05, 0, 0.04, -0.13, stripe)
  box(craft, 0.07, 0.012, 0.03, 0, 0.02, -0.14, body)
  box(craft, 0.02, 0.02, 0.03, 0, 0.02, 0.15, metal)
  craft.userData.kind = 'liner'
  return craft
}

function jet() {
  const craft = new THREE.Group()
  const body = lambert('#3e4a5c')
  const wing = lambert('#d5deea')
  const glass = lambert('#8fd0e8')
  box(craft, 0.03, 0.03, 0.24, 0, 0, 0.02, body)
  box(craft, 0.02, 0.02, 0.06, 0, 0.004, 0.15, body)
  box(craft, 0.2, 0.01, 0.05, 0, 0, 0, wing).rotation.y = 0.45
  box(craft, 0.012, 0.055, 0.04, 0, 0.03, -0.08, body)
  box(craft, 0.02, 0.016, 0.04, 0, 0.012, 0.06, glass)
  const exhaust = box(craft, 0.016, 0.016, 0.03, 0, 0, -0.11, basic('#e07a5f'))
  craft.userData.exhaust = exhaust
  craft.userData.kind = 'jet'
  return craft
}

function rocket() {
  const craft = new THREE.Group()
  const body = lambert('#f6efe4')
  const band = lambert('#c4453a')
  const fin = lambert('#f2c14e')
  box(craft, 0.07, 0.07, 0.26, 0, 0, 0, body)
  box(craft, 0.05, 0.05, 0.07, 0, 0, 0.15, band)
  box(craft, 0.03, 0.03, 0.06, 0, 0, 0.2, body)
  box(craft, 0.14, 0.016, 0.06, 0, 0, -0.1, fin)
  box(craft, 0.016, 0.14, 0.06, 0, 0, -0.1, fin)
  const flame = box(craft, 0.035, 0.035, 0.1, 0, 0, -0.2, basic('#ff7a3c'))
  craft.userData.flame = flame
  craft.userData.kind = 'rocket'
  return craft
}

export function createFleet(scene: { add: (node: object) => void; remove: (node: object) => void }) {
  const crafts = [paperPlane(), beachPlane(), airliner(), jet(), rocket()]
  const fleet = new THREE.Group()
  crafts.forEach((craft) => {
    craft.visible = false
    fleet.add(craft)
  })
  scene.add(fleet)

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.055, 16),
    new THREE.MeshBasicMaterial({ color: '#140e0c', transparent: true, opacity: 0.28, depthWrite: false }),
  )
  shadow.visible = false
  scene.add(shadow)

  const trailLength = 22
  const trailPositions = new Float32Array(trailLength * 3)
  const trailGeometry = new THREE.BufferGeometry()
  trailGeometry.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3))
  const trailMaterial = new THREE.PointsMaterial({
    color: '#f4f7fb',
    size: 5,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  })
  const trail = new THREE.Points(trailGeometry, trailMaterial)
  trail.visible = false
  trail.frustumCulled = false
  scene.add(trail)
  const outward = new THREE.Vector3()
  const heading = new THREE.Vector3()
  const aim = new THREE.Vector3()

  let angle = 0.4
  let trailCount = 0
  let flightToken = -1
  let flightStart = 0

  const hide = () => {
    crafts.forEach((craft) => {
      craft.visible = false
    })
    shadow.visible = false
    trail.visible = false
  }

  const fade = (opacity: number) => {
    fleet.traverse((node: { material?: { opacity: number; transparent: boolean; depthWrite: boolean } }) => {
      if (!node.material) return
      node.material.transparent = opacity < 0.99
      node.material.opacity = opacity
      node.material.depthWrite = opacity > 0.99
    })
    shadow.material.opacity = 0.28 * opacity
    trailMaterial.opacity = 0.85 * opacity
  }

  const update = (
    flight: { tier: number; token: number } | null,
    dt: number,
    now: number,
    viewRadius = 1.3,
  ) => {
    if (!flight || flight.tier < 0) {
      hide()
      flightToken = -1
      return
    }
    if (flight.token !== flightToken) {
      flightToken = flight.token
      flightStart = now
      angle = 0.2
      trailCount = 0
      crafts.forEach((craft, index) => {
        craft.visible = index === flight.tier
      })
      trailMaterial.color.set(TRAIL[flight.tier] || '#f4f7fb')
    }
    const elapsed = (now - flightStart) / 1000
    const orbitFor = 2.5
    const departFor = 1.35
    if (elapsed > orbitFor + departFor) {
      hide()
      return
    }
    const tier = flight.tier
    const departT = elapsed > orbitFor ? Math.min(1, (elapsed - orbitFor) / departFor) : 0
    const eased = departT * departT
    const craft = crafts[tier]
    const scale = Math.min(1.35, Math.max(0.95, viewRadius / 3.1))
    const orbitRadius = Math.min(1.1, Math.max(0.78, viewRadius - 0.16 * scale - 0.08))
    const radius = orbitRadius + eased * Math.max(0.55, viewRadius * 0.9)
    angle += dt * (SPEED[tier] ?? 1)
    const incline = INCLINE[tier] ?? 0
    const lean = Math.cos(angle)
    const rise = Math.sin(angle)
    craft.position.set(lean * radius, rise * Math.sin(incline) * radius, rise * Math.cos(incline) * radius)
    craft.scale.setScalar(scale * (1 + eased * 0.45))
    outward.copy(craft.position).normalize()
    aim.set(-rise, lean * Math.sin(incline), lean * Math.cos(incline)).multiplyScalar(1 - eased)
    aim.addScaledVector(outward, eased * 1.8)
    heading.copy(craft.position).add(aim)
    craft.up.copy(outward)
    craft.lookAt(heading)
    craft.rotateZ(tier === 0 ? Math.sin(now / 180) * 0.35 : -0.25)
    fade(1 - eased)
    const prop = craft.userData.prop as { rotation: { z: number } } | undefined
    if (prop) prop.rotation.z += dt * 28
    const flame = craft.userData.flame as { scale: { z: number } } | undefined
    if (flame) flame.scale.z = 0.75 + Math.sin(now / 40) * 0.35
    const exhaust = craft.userData.exhaust as { scale: { z: number } } | undefined
    if (exhaust) exhaust.scale.z = 0.8 + Math.sin(now / 50) * 0.25

    shadow.visible = eased < 0.35
    shadow.position.copy(craft.position).normalize().multiplyScalar(1.025)
    shadow.lookAt(0, 0, 0)
    shadow.scale.setScalar(1 + (radius - 1.12) * 2.4)

    const nearSide = craft.position.z > -0.05 || eased > 0.2
    craft.visible = nearSide
    if (!nearSide) shadow.visible = false
    if (!TRAIL[tier] || !nearSide) {
      trail.visible = false
      return
    }
    if (trailCount === trailLength) {
      trailPositions.copyWithin(0, 3, trailLength * 3)
      trailCount -= 1
    }
    const slot = trailCount * 3
    trailPositions[slot] = craft.position.x
    trailPositions[slot + 1] = craft.position.y
    trailPositions[slot + 2] = craft.position.z
    trailCount += 1
    trailGeometry.setDrawRange(0, trailCount)
    trailGeometry.attributes.position.needsUpdate = true
    trail.visible = trailCount > 1
  }

  const dispose = () => {
    scene.remove(fleet)
    scene.remove(shadow)
    scene.remove(trail)
    fleet.traverse((node: { geometry?: { dispose: () => void }; material?: { dispose: () => void } }) => {
      node.geometry?.dispose()
      node.material?.dispose()
    })
    shadow.geometry.dispose()
    shadow.material.dispose()
    trailGeometry.dispose()
    trailMaterial.dispose()
  }

  return { update, dispose }
}
