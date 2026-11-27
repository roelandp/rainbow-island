import { describe, expect, it } from 'vitest'
import { currentIsland, emptyIslands, emptyProfile } from '../storage/schema'
import { addNewIslands, newVehicles } from './islandflow'

describe('island flow', () => {
  it('adds every missing island with its name and keeps the first one', () => {
    const islands = emptyIslands()
    const first = islands.list[0]
    first.blocks.push({ x: 0, z: 0, y: 0, type: 'gras' })
    const r = addNewIslands(islands, [18, 8, 2])
    expect(r.added).toEqual([1, 2])
    expect(r.islands.list.map((i) => i.naam)).toEqual(['Regenboogeiland', 'Zonnetjeseiland', 'Sterreneiland'])
    expect(r.islands.list[0]).toBe(first)
    expect(r.islands.list[2]).toEqual({ naam: 'Sterreneiland', blocks: [], seenStep: 0, lighthouses: [] })
  })

  it('never removes an island', () => {
    const islands = addNewIslands(emptyIslands(), [18, 8, 0]).islands
    const r = addNewIslands(islands, [17])
    expect(r.added).toEqual([])
    expect(r.islands.list).toHaveLength(3)
  })

  it('adds vehicles once', () => {
    const r = newVehicles(emptyIslands(), ['boot', 'motor'])
    expect(r.added).toEqual(['motor'])
    expect(newVehicles(r.islands, ['boot', 'motor']).added).toEqual([])
  })

  it('builds on the island Katrien is on', () => {
    const p = emptyProfile()
    p.islands = addNewIslands(p.islands, [18, 0]).islands
    p.islands.current = 1
    currentIsland(p).blocks.push({ x: 1, z: 1, y: 0, type: 'zand' })
    expect(p.islands.list[0].blocks).toEqual([])
    expect(p.islands.list[1].blocks).toHaveLength(1)
  })
})

describe('first start after the update with a full island', () => {
  it('gets island 2 right away and keeps island 1 as it was', async () => {
    const full = (await import('../storage/fixtures/save-v2-full.json')).default
    const { migrate } = await import('../storage/schema')
    const { islandSteps, landPoints } = await import('./islands')
    const p = migrate(JSON.parse(JSON.stringify(full))).profiles.wyne
    const before = JSON.parse(JSON.stringify(p.islands.list[0]))
    // All 55 words and 100 facts, no rounds since the update yet.
    const r = addNewIslands(p.islands, islandSteps(landPoints(55, 100, 0)))
    expect(r.added).toEqual([1])
    expect(r.islands.list[0]).toEqual(before)
    expect(r.islands.current).toBe(0)
  })
})
