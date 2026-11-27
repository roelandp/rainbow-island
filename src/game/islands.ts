/**
 * Land over many islands. Learned (or almost learned) words, automated facts and
 * every 10 rounds all earn points; 10 points make a strip of land. The first island
 * grows to 13x13, every later one to 8x8, and only then does the next one appear.
 */
import { START_SIZE, sizeForStep, type IslandSize } from './island'

export const FIRST_MAX = 13
export const NEXT_MAX = 8
export const ROUNDS_PER_STRIP = 10
const POINTS_PER_STRIP = 10
const WORD_POINTS = 2

const stepsFor = (max: number) => (max - START_SIZE) * 2
const FIRST_POINTS = stepsFor(FIRST_MAX) * POINTS_PER_STRIP
const NEXT_POINTS = stepsFor(NEXT_MAX) * POINTS_PER_STRIP

export const ISLAND_NAMES = [
  'Regenboogeiland',
  'Zonnetjeseiland',
  'Sterreneiland',
  'Bloemeneiland',
  'Hartjeseiland',
  'Wolkjeseiland',
  'Schelpeneiland',
  'Snoepjeseiland',
]

export function landPoints(words: number, facts: number, roundsSince: number): number {
  const chunks = Math.floor(Math.max(0, roundsSince) / ROUNDS_PER_STRIP)
  return words * WORD_POINTS + facts + chunks * POINTS_PER_STRIP
}

/** Steps per island in order; the last island is the one still growing. */
export function islandSteps(points: number): number[] {
  const steps: number[] = []
  let left = Math.max(0, Math.floor(points))
  let cap = FIRST_POINTS
  while (left >= cap) {
    steps.push(cap / POINTS_PER_STRIP)
    left -= cap
    cap = NEXT_POINTS
  }
  steps.push(Math.floor(left / POINTS_PER_STRIP))
  return steps
}

export function islandSizeAt(index: number, step: number): IslandSize {
  return sizeForStep(step, index === 0 ? FIRST_MAX : NEXT_MAX)
}

export function islandName(index: number): string {
  return ISLAND_NAMES[index] ?? `Eiland ${index + 1}`
}

/**
 * The growth bar for the newest island. Almost-learned points fill half, but the
 * bar only reaches the end when the strip is really earned. The next chunk of
 * 10 rounds always finishes a strip on its own.
 */
export function growthInfo(points: number, almostPoints: number, roundsSince: number): { fill: number; wordsToGo: number; factsToGo: number; roundsToGo: number } {
  const inStep = Math.max(0, Math.floor(points)) % POINTS_PER_STRIP
  const left = POINTS_PER_STRIP - inStep
  const half = 0.5 * Math.min(Math.max(0, almostPoints), left)
  return {
    fill: Math.min(0.95, (inStep + half) / POINTS_PER_STRIP),
    wordsToGo: Math.ceil(left / WORD_POINTS),
    factsToGo: left,
    roundsToGo: ROUNDS_PER_STRIP - (Math.max(0, roundsSince) % ROUNDS_PER_STRIP),
  }
}
