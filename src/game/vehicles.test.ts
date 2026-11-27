import { describe, expect, it } from 'vitest'
import { earnedVehicles, vehicleLockedText } from './vehicles'

describe('vehicles', () => {
  it('has the boat from the start', () => {
    expect(earnedVehicles(0, 0)).toEqual(['boot'])
  })
  it('earns the red plane after 10 rounds', () => {
    expect(earnedVehicles(10, 4)).toEqual(['boot', 'vliegtuig'])
    expect(earnedVehicles(9, 4)).toEqual(['boot'])
  })
  it('earns the motorbike after 5 play days', () => {
    expect(earnedVehicles(9, 5)).toEqual(['boot', 'motor'])
  })
  it('says what is still needed', () => {
    expect(vehicleLockedText('vliegtuig')).toBe('na 10 rondes')
    expect(vehicleLockedText('motor')).toBe('na 5 dagen spelen')
  })
})
