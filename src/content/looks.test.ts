import { describe, expect, it } from 'vitest'
import { hatById, lockedText, sanitiseLook, toggleItem, visibleHats, type Look } from './looks'

const look = (hats: string[]): Look => ({ hats, pattern: null, cape: null })
const all = { learned: 99, rounds: 99, days: 99, fed: 99, newDays: 99 }

describe('dress-up mounts', () => {
  it('puts the items in their new places', () => {
    expect(hatById('helmet')?.mount).toBe('over')
    expect(hatById('ketting')?.mount).toBe('neck')
    expect(hatById('halsband')?.mount).toBe('neck')
    expect(hatById('yarn')?.mount).toBe('paw')
    expect(hatById('mouse-toy')?.mount).toBe('mouth')
  })

  it('one thing around the neck', () => {
    expect(toggleItem(look(['ketting']), 'halsband').hats).toEqual(['halsband'])
  })

  it('the helmet takes off head items but keeps face items', () => {
    expect(toggleItem(look(['crown', 'zonnebril']), 'helmet').hats).toEqual(['zonnebril', 'helmet'])
  })

  it('a head item takes off the helmet', () => {
    expect(toggleItem(look(['helmet']), 'crown').hats).toEqual(['crown'])
  })

  it('taking something off only removes that item', () => {
    expect(toggleItem(look(['helmet', 'crown', 'yarn', 'ketting']), 'yarn').hats).toEqual(['helmet', 'crown', 'ketting'])
  })

  it('head items stay many', () => {
    expect(toggleItem(look(['crown']), 'bow').hats).toEqual(['crown', 'bow'])
  })

  it('hides head items under the helmet and items without a place on this pose', () => {
    expect(visibleHats(['helmet', 'crown', 'yarn', 'ketting'], ['head', 'face', 'over', 'mouth', 'paw'])).toEqual(['helmet', 'yarn'])
    expect(visibleHats(['crown', 'ketting'], ['head', 'face', 'over', 'neck'])).toEqual(['crown', 'ketting'])
  })

  it('keeps an old outfit that breaks the new rules', () => {
    expect(sanitiseLook(look(['helmet', 'crown', 'yarn', 'ketting']), all).hats).toEqual(['helmet', 'crown', 'yarn', 'ketting'])
  })

  it('the collar counts days from the update', () => {
    expect(hatById('halsband')?.unlock).toEqual({ kind: 'newDays', at: 3 })
    expect(lockedText({ kind: 'newDays', at: 3 })).toBe('na 3 dagen spelen')
  })
})
