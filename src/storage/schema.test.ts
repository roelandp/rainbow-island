import { describe, expect, it } from 'vitest'
import full from './fixtures/save-v2-full.json'
import small from './fixtures/save-v2-small.json'
import { SCHEMA_VERSION, currentIsland, emptyProfile, migrate } from './schema'

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x))

/** Everything in a schema-2 profile except `island`, which moves into `islands`. */
const KEPT = ['naam', 'words', 'tafels', 'inventory', 'look', 'days', 'tests', 'settings', 'stats', 'buildTime', 'extensionUsed'] as const

describe.each([
  ['full', full],
  ['small', small],
])('schema 2 save (%s) keeps everything', (_name, fixture) => {
  const before = clone(fixture) as any
  const after = migrate(clone(fixture))
  const p = after.profiles.wyne as any

  it('is schema 3', () => {
    expect(SCHEMA_VERSION).toBe(3)
    expect(after.schemaVersion).toBe(3)
  })

  it('moves the old island to the first island, untouched', () => {
    const old = before.profiles.wyne.island
    expect(p.island).toBeUndefined()
    expect(p.islands.list).toHaveLength(1)
    expect(p.islands.list[0]).toEqual({ naam: 'Regenboogeiland', blocks: old.blocks, seenStep: old.seenStep, lighthouses: old.lighthouses })
    expect(p.islands.current).toBe(0)
  })

  it('starts counting rounds and days from the update', () => {
    expect(p.islands.roundsBase).toBe(64)
    expect(p.islands.daysBase).toBe(21)
    expect(p.islands.vehicles).toEqual(['boot'])
  })

  it.each(KEPT)('keeps %s', (key) => {
    expect(p[key]).toEqual(before.profiles.wyne[key])
  })
})

describe('schema 3 migration', () => {
  it('is idempotent', () => {
    const once = migrate(clone(full))
    expect(migrate(clone(once))).toEqual(once)
  })

  it('keeps a schema 3 save with several islands', () => {
    const once = migrate(clone(full))
    const p = once.profiles.wyne
    p.islands.list.push({ naam: 'Zonnetjeseiland', blocks: [{ x: 0, z: 0, y: 0, type: 'zand' }], seenStep: 2, lighthouses: [] })
    p.islands.current = 1
    p.islands.vehicles = ['boot', 'motor']
    expect(migrate(clone(once))).toEqual(once)
  })

  it.each([
    ['null', null],
    ['empty', {}],
    ['broken islands', { profiles: { wyne: { islands: { list: [], current: 9, vehicles: ['ufo'] } } } }],
  ])('repairs %s without throwing', (_name, raw) => {
    const p = migrate(raw).profiles.wyne
    expect(p.islands.list).toHaveLength(1)
    expect(p.islands.current).toBe(0)
    expect(p.islands.vehicles).toEqual(['boot'])
  })

  it('currentIsland clamps a bad index', () => {
    const p = emptyProfile()
    p.islands.current = 5
    expect(currentIsland(p)).toBe(p.islands.list[0])
  })
})
