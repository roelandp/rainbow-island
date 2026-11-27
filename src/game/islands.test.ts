import { describe, expect, it } from 'vitest'
import { growthInfo, islandName, islandSizeAt, islandSteps, landPoints } from './islands'

describe('land for many islands', () => {
  it('points: words 2, facts 1, rounds 10 per 10', () => {
    expect(landPoints(5, 0, 0)).toBe(10)
    expect(landPoints(0, 7, 0)).toBe(7)
    expect(landPoints(0, 0, 19)).toBe(10)
    expect(landPoints(0, 0, 20)).toBe(20)
    expect(landPoints(0, 0, -5)).toBe(0)
  })

  it('first island fills before the second appears', () => {
    expect(islandSteps(0)).toEqual([0])
    expect(islandSteps(179)).toEqual([17])
    expect(islandSteps(180)).toEqual([18, 0])
    expect(islandSteps(210)).toEqual([18, 3])
  })

  it('later islands stop at 8x8 and the next one starts', () => {
    expect(islandSteps(180 + 80)).toEqual([18, 8, 0])
    expect(islandSteps(180 + 80 * 3 + 25)).toEqual([18, 8, 8, 8, 2])
    expect(islandSizeAt(1, 8)).toEqual({ w: 8, d: 8, step: 8 })
    expect(islandSizeAt(1, 20)).toEqual({ w: 8, d: 8, step: 8 })
    expect(islandSizeAt(0, 18)).toEqual({ w: 13, d: 13, step: 18 })
  })

  it('names run out into numbers', () => {
    expect(islandName(0)).toBe('Regenboogeiland')
    expect(islandName(7)).toBe('Snoepjeseiland')
    expect(islandName(8)).toBe('Eiland 9')
  })

  it('growth bar counts words, facts and rounds to the next strip', () => {
    const g = growthInfo(180 + 4, 0, 3)
    expect(g.wordsToGo).toBe(3)
    expect(g.factsToGo).toBe(6)
    expect(g.roundsToGo).toBe(7)
    expect(g.fill).toBeCloseTo(0.4)
  })

  it('growth bar half-fills for almost learned points', () => {
    expect(growthInfo(0, 4, 0).fill).toBeCloseTo(0.2)
  })
})
