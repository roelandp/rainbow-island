/**
 * What Katrien can wear, and what unlocks it: the hats of Kit Nugget Eiland plus the
 * Rainbow Kitten items (bow, crown, party hat, cape, toy mouse). Thresholds are small:
 * Wyne is 7 and the lists have about 55 words.
 */

export interface Look {
  hats: string[]
  cape: string | null
  pattern: string | null
}

export const EMPTY_LOOK: Look = { hats: [], pattern: null, cape: null }

/** How far Wyne got; every unlock is earned by playing, never bought. */
export interface LookProgress {
  learned: number
  rounds: number
  days: number
  fed: number
  /** Days played since the islands update (schema 3), for things that are new since then. */
  newDays: number
}

export interface Unlock {
  kind: keyof LookProgress
  at: number
}

/**
 * Where an item sits: on top of the `head`, on the `face`, `over` the whole head (the
 * helmet), round the `neck`, in her `mouth` or in her front `paw`.
 */
export type HatMount = 'head' | 'face' | 'over' | 'neck' | 'paw' | 'mouth'

/** Only one item at a time on these. */
const SINGLE: HatMount[] = ['neck', 'paw', 'mouth', 'over']

export interface Hat {
  id: string
  naam: string
  /** `item` uses the art in public/items, `draw` is painted in code. */
  source: 'item' | 'draw'
  mount: HatMount
  unlock: Unlock
  /** Width as a fraction of the head width. */
  scale: number
  /** Nudges in head widths, before the head tilt is applied. */
  dx: number
  dy: number
  /** Extra tilt in degrees on top of the head tilt. */
  rot: number
  /** Point of the picture (fractions) that sits on the mount; the mouse hangs by its tail. */
  pivot?: { x: number; y: number }
}

export const HATS: Hat[] = [
  { id: 'bow', naam: 'Strik', source: 'item', mount: 'head', unlock: { kind: 'rounds', at: 1 }, scale: 0.42, dx: 0.3, dy: 0.1, rot: 18 },
  { id: 'bowtie', naam: 'Vlinderdas', source: 'item', mount: 'face', unlock: { kind: 'rounds', at: 2 }, scale: 0.42, dx: 0, dy: 0.42, rot: 0 },
  { id: 'bloemenkrans', naam: 'Bloemenkransje', source: 'draw', mount: 'head', unlock: { kind: 'learned', at: 2 }, scale: 1.0, dx: 0, dy: 0.08, rot: 0 },
  { id: 'party-hat', naam: 'Feesthoed', source: 'item', mount: 'head', unlock: { kind: 'learned', at: 3 }, scale: 0.42, dx: 0.1, dy: 0.02, rot: 14 },
  { id: 'zonnebril', naam: 'Zonnebril', source: 'draw', mount: 'face', unlock: { kind: 'days', at: 2 }, scale: 0.82, dx: 0, dy: 0, rot: 0 },
  { id: 'sterrenspeld', naam: 'Sterrenspeldje', source: 'draw', mount: 'head', unlock: { kind: 'rounds', at: 3 }, scale: 0.4, dx: 0.3, dy: 0.18, rot: 14 },
  { id: 'hartjesbril', naam: 'Hartjesbril', source: 'draw', mount: 'face', unlock: { kind: 'learned', at: 5 }, scale: 0.82, dx: 0, dy: 0, rot: 0 },
  { id: 'regenboogstrik', naam: 'Regenboogstrik', source: 'draw', mount: 'head', unlock: { kind: 'days', at: 3 }, scale: 0.44, dx: -0.36, dy: 0.02, rot: -20 },
  { id: 'halsband', naam: 'Halsband', source: 'draw', mount: 'neck', unlock: { kind: 'newDays', at: 3 }, scale: 0.78, dx: 0, dy: 0, rot: 0 },
  { id: 'fish', naam: 'Visje', source: 'item', mount: 'head', unlock: { kind: 'fed', at: 3 }, scale: 0.9, dx: 0, dy: 0.05, rot: -10 },
  { id: 'mouse-toy', naam: 'Speelmuis', source: 'item', mount: 'mouth', unlock: { kind: 'rounds', at: 5 }, scale: 0.5, dx: 0, dy: 0, rot: -75, pivot: { x: 0.97, y: 0.5 } },
  { id: 'bell', naam: 'Belletje', source: 'item', mount: 'head', unlock: { kind: 'learned', at: 8 }, scale: 0.34, dx: 0.04, dy: 0.06, rot: 0 },
  { id: 'yarn', naam: 'Bolletje wol', source: 'item', mount: 'paw', unlock: { kind: 'learned', at: 10 }, scale: 0.36, dx: 0, dy: 0.02, rot: 0 },
  { id: 'ketting', naam: 'Ketting', source: 'draw', mount: 'neck', unlock: { kind: 'days', at: 4 }, scale: 0.78, dx: 0, dy: 0, rot: 0 },
  { id: 'tiara', naam: 'Prinsessenkroontje', source: 'draw', mount: 'head', unlock: { kind: 'rounds', at: 8 }, scale: 0.6, dx: 0, dy: 0.06, rot: 0 },
  { id: 'eenhoorn', naam: 'Eenhoornhoorn', source: 'draw', mount: 'head', unlock: { kind: 'days', at: 5 }, scale: 0.5, dx: 0, dy: 0.1, rot: 0 },
  { id: 'feather', naam: 'Veertje', source: 'item', mount: 'head', unlock: { kind: 'learned', at: 15 }, scale: 0.46, dx: 0.16, dy: 0.05, rot: 16 },
  { id: 'hogehoed', naam: 'Hoge hoed', source: 'draw', mount: 'head', unlock: { kind: 'learned', at: 20 }, scale: 0.82, dx: 0, dy: 0.02, rot: 0 },
  { id: 'lama', naam: 'Kleine lama', source: 'draw', mount: 'head', unlock: { kind: 'learned', at: 25 }, scale: 0.78, dx: 0, dy: 0.02, rot: 0 },
  { id: 'crown', naam: 'Kroontje', source: 'item', mount: 'head', unlock: { kind: 'learned', at: 35 }, scale: 0.66, dx: 0, dy: 0.05, rot: 0 },
  { id: 'helmet', naam: 'Astronautenhelm', source: 'draw', mount: 'over', unlock: { kind: 'learned', at: 50 }, scale: 1.32, dx: 0, dy: -0.12, rot: 0 },
]

export interface CapeColor {
  id: string
  naam: string
  color: string
  /** Art in public/items instead of a painted cape. */
  item?: string
  unlock: Unlock
}

/** Capes only show on the sprites, never on the 3D model. */
export const CAPES: CapeColor[] = [
  { id: 'rood', naam: 'Rode cape', color: '#e74c3c', unlock: { kind: 'rounds', at: 0 } },
  { id: 'blauw', naam: 'Blauwe cape', color: '#3498db', unlock: { kind: 'rounds', at: 3 } },
  { id: 'super', naam: 'Supercape', color: '#e74c3c', item: 'cape', unlock: { kind: 'rounds', at: 4 } },
  { id: 'groen', naam: 'Groene cape', color: '#2ecc71', unlock: { kind: 'days', at: 3 } },
  { id: 'paars', naam: 'Paarse cape', color: '#9b59b6', unlock: { kind: 'learned', at: 12 } },
  { id: 'roze', naam: 'Roze cape', color: '#f78fb3', unlock: { kind: 'fed', at: 5 } },
  { id: 'goud', naam: 'Gouden cape', color: '#f1c40f', unlock: { kind: 'learned', at: 30 } },
]

export interface Pattern {
  id: string
  naam: string
  unlock: Unlock
}

/**
 * Fur patterns from Kit Nugget (tiger, zebra, leopard) painted over orange fur. Katrien is
 * a calico with her own patches, so there are none; the field stays in Look for old saves.
 */
export const PATTERNS: Pattern[] = []

export function hatById(id: string | null): Hat | undefined {
  return id ? HATS.find((h) => h.id === id) : undefined
}

export function capeById(id: string | null): CapeColor | undefined {
  return id ? CAPES.find((c) => c.id === id) : undefined
}

export function patternById(id: string | null): Pattern | undefined {
  return id ? PATTERNS.find((p) => p.id === id) : undefined
}

export function unlocked(u: Unlock, p: LookProgress): boolean {
  return p[u.kind] >= u.at
}

/** Why something is still locked, in Dutch. */
export function lockedText(u: Unlock): string {
  switch (u.kind) {
    case 'learned':
      return `bij ${u.at} woorden geleerd`
    case 'rounds':
      return u.at === 1 ? 'na je eerste ronde' : `na ${u.at} rondes`
    case 'days':
      return `na ${u.at} dagen spelen`
    case 'fed':
      return `na ${u.at} vissnoepjes`
    case 'newDays':
      return `na ${u.at} dagen spelen`
  }
}

/** Drops anything that is not unlocked (any more), so a wiped profile cannot keep a hat. */
export function sanitiseLook(look: Look, p: LookProgress): Look {
  const hats = (look.hats || []).filter((id) => {
    const h = hatById(id)
    return h && unlocked(h.unlock, p)
  })
  const cape = capeById(look.cape)
  const pattern = patternById(look.pattern)
  return {
    hats,
    cape: cape && unlocked(cape.unlock, p) ? cape.id : null,
    pattern: pattern && unlocked(pattern.unlock, p) ? pattern.id : null,
  }
}

/**
 * Puts an item on or takes it off. On the neck, in the mouth and in the paw only one
 * item fits; the helmet goes over the head, so it and the head items exclude each other.
 * Face items (glasses, bow tie) stay on: they are under the glass.
 */
export function toggleItem(look: Look, id: string): Look {
  const item = hatById(id)
  if (look.hats.includes(id)) return { ...look, hats: look.hats.filter((x) => x !== id) }
  if (!item) return look
  const keep = look.hats.filter((x) => {
    const other = hatById(x)
    if (!other) return true
    if (SINGLE.includes(item.mount) && other.mount === item.mount) return false
    if (item.mount === 'over' && other.mount === 'head') return false
    if (item.mount === 'head' && other.mount === 'over') return false
    return true
  })
  return { ...look, hats: [...keep, id] }
}

/** What is drawn on a pose: head items hide under the helmet, items without a place on this pose are left out. */
export function visibleHats(hats: string[], available: HatMount[]): string[] {
  const helmet = hats.some((id) => hatById(id)?.mount === 'over')
  return hats.filter((id) => {
    const h = hatById(id)
    if (!h || !available.includes(h.mount)) return false
    return !(helmet && h.mount === 'head')
  })
}
