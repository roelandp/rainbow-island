import * as THREE from 'three'
import { buildBoat, animateBoat } from './animals'

/**
 * How Katrien travels between islands: the rowing boat, a red plane, and a pink
 * motorbike that rides over a rainbow bridge. All built from primitives, nose at +Z,
 * bottom at y = 0. userData.seat is where Katrien sits.
 */

export type VehicleKind = 'boot' | 'vliegtuig' | 'motor'

const mats = new Map<string, THREE.Material>()
function mat(hex: string, roughness = 0.7): THREE.Material {
  const key = `${hex}:${roughness}`
  let m = mats.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: hex, roughness, metalness: 0 })
    mats.set(key, m)
  }
  return m
}

function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, material)
  m.position.set(x, y, z)
  m.rotation.set(rx, ry, rz)
  m.castShadow = true
  parent.add(m)
  return m
}

function seat(root: THREE.Object3D, x: number, y: number, z: number): THREE.Object3D {
  const s = new THREE.Object3D()
  s.name = 'seat'
  s.position.set(x, y, z)
  root.add(s)
  root.userData.seat = s
  return s
}

export function buildVliegtuig(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'vliegtuig'
  const RED = mat('#e8453c', 0.5)
  const WHITE = mat('#fff7f0')
  const DARK = mat('#5b4a5e')
  // fuselage along +Z
  add(root, new THREE.CylinderGeometry(0.16, 0.1, 1.1, 14), RED, 0, 0.3, 0, Math.PI / 2)
  add(root, new THREE.SphereGeometry(0.16, 14, 10), RED, 0, 0.3, 0.55)
  // wings and tail
  add(root, new THREE.BoxGeometry(1.5, 0.04, 0.3), RED, 0, 0.28, 0.12)
  add(root, new THREE.BoxGeometry(1.4, 0.03, 0.06), WHITE, 0, 0.305, 0.0)
  add(root, new THREE.BoxGeometry(0.55, 0.03, 0.18), RED, 0, 0.34, -0.5)
  add(root, new THREE.BoxGeometry(0.03, 0.24, 0.2), RED, 0, 0.46, -0.5)
  // propeller
  const prop = new THREE.Group()
  prop.position.set(0, 0.3, 0.72)
  root.add(prop)
  add(prop, new THREE.BoxGeometry(0.5, 0.05, 0.02), DARK, 0, 0, 0)
  add(prop, new THREE.SphereGeometry(0.05, 10, 8), WHITE, 0, 0, 0)
  root.userData.prop = prop
  // wheels
  for (const s of [-1, 1]) add(root, new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12), DARK, s * 0.18, 0.06, 0.18, 0, 0, Math.PI / 2)
  seat(root, 0, 0.42, -0.08)
  return root
}

export function buildMotor(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'motor'
  const PINK = mat('#f47fb4', 0.45)
  const LILA = mat('#b79cf2', 0.5)
  const DARK = mat('#4d4254')
  const SILVER = mat('#dfe3ea', 0.3)
  for (const z of [-0.36, 0.36]) {
    add(root, new THREE.TorusGeometry(0.15, 0.05, 8, 18), DARK, 0, 0.17, z, 0, Math.PI / 2)
    add(root, new THREE.CylinderGeometry(0.06, 0.06, 0.06, 10), SILVER, 0, 0.17, z, 0, 0, Math.PI / 2)
  }
  add(root, new THREE.BoxGeometry(0.2, 0.18, 0.56), PINK, 0, 0.3, 0)
  add(root, new THREE.BoxGeometry(0.22, 0.08, 0.3), LILA, 0, 0.42, -0.1)
  add(root, new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), SILVER, 0, 0.42, 0.3, 0.5)
  add(root, new THREE.BoxGeometry(0.42, 0.03, 0.03), SILVER, 0, 0.58, 0.38)
  add(root, new THREE.SphereGeometry(0.06, 10, 8), mat('#fff6c2', 0.2), 0, 0.44, 0.42)
  seat(root, 0, 0.46, -0.12)
  return root
}

const RAINBOW = ['#ff8a8a', '#ffc178', '#fff08a', '#9fe6a0', '#8fd3ff', '#c4a4ff']

/** Six colored lanes along +Z, `length` long, lying just above the water. Scale z to grow it. */
export function buildRegenboogbrug(length: number): THREE.Group {
  const root = new THREE.Group()
  root.name = 'regenboogbrug'
  const lane = 0.13
  RAINBOW.forEach((hex, i) => {
    const m = add(root, new THREE.BoxGeometry(lane, 0.05, length), mat(hex, 0.6), (i - (RAINBOW.length - 1) / 2) * lane, 0, length / 2)
    m.receiveShadow = true
  })
  return root
}

export function buildVehicle(kind: VehicleKind): THREE.Group {
  if (kind === 'vliegtuig') return buildVliegtuig()
  if (kind === 'motor') return buildMotor()
  const boat = buildBoat()
  return boat
}

/** Small motion while travelling: oars, propeller, a bobbing boat. */
export function animateVehicle(kind: VehicleKind, v: THREE.Group, t: number): void {
  if (kind === 'boot') animateBoat(v, t, true)
  if (kind === 'vliegtuig') {
    const prop = v.userData.prop as THREE.Object3D | undefined
    if (prop) prop.rotation.z = t * 40
  }
}

/** A far island: a sandy disc with a green top, sized from the island's tiles. */
export function buildFarIsland(w: number, d: number): THREE.Group {
  const root = new THREE.Group()
  root.name = 'far-island'
  const r = 0.28 + Math.max(w, d) * 0.07
  const sand = add(root, new THREE.CylinderGeometry(r, r * 1.08, 0.22, 20), mat('#f3dca6', 0.9), 0, 0, 0)
  sand.scale.z = d / Math.max(w, d)
  const top = add(root, new THREE.CylinderGeometry(r * 0.82, r * 0.86, 0.1, 20), mat('#9ed68a', 0.9), 0, 0.15, 0)
  top.scale.z = sand.scale.z
  // one tiny palm, so it reads as an island from afar
  add(root, new THREE.CylinderGeometry(0.025, 0.035, 0.3, 6), mat('#c79a6b'), 0, 0.35, 0)
  add(root, new THREE.SphereGeometry(0.12, 10, 6), mat('#6cc070'), 0, 0.52, 0).scale.y = 0.5
  return root
}
