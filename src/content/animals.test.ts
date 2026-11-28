import { describe, expect, it } from 'vitest'
import { ANIMAL_IDS } from '../scene/animals'
import { ANIMALS, animalById } from './animals'

describe('Papa', () => {
  it('visits as a special guest, not in the normal animal rotation', () => {
    expect(animalById('papa').id).toBe('papa')
    expect(animalById('papa').naam).toBe('Papa')
    expect(ANIMAL_IDS).not.toContain('papa')
  })

  it('asks for the Dutch meaning of English words', () => {
    expect(animalById('papa').askWord.some((l) => l.includes('{woord}') && l.includes('Nederlands'))).toBe(true)
  })

  it('no line says Kit Nugget, calls Katrien "hij", or has an em-dash', () => {
    for (const a of ANIMALS) {
      for (const line of [...a.ask, ...a.askWord, ...a.askSom, ...a.happy, ...a.learn, ...a.bye]) {
        expect(line).not.toMatch(/Kit Nugget|—/)
        expect(line).not.toMatch(/\b(hij|hem)\b/i)
      }
    }
  })
})
