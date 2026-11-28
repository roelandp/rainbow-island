import { afterEach, describe, expect, it, vi } from 'vitest'
import { guardedTrip } from './trip'

afterEach(() => vi.useRealTimers())

describe('guardedTrip', () => {
  it('runs swap exactly once on a normal trip', async () => {
    const swap = vi.fn()
    await guardedTrip((s) => Promise.resolve().then(s), swap, 1000)
    expect(swap).toHaveBeenCalledTimes(1)
  })

  it('still swaps and settles when the trip fails', async () => {
    const swap = vi.fn()
    await guardedTrip(() => Promise.reject(new Error('webgl')), swap, 1000)
    expect(swap).toHaveBeenCalledTimes(1)
  })

  it('gives up on a trip that hangs, so the game never gets stuck', async () => {
    vi.useFakeTimers()
    const swap = vi.fn()
    let done = false
    void guardedTrip(() => new Promise<void>(() => {}), swap, 1000).then(() => (done = true))
    await vi.advanceTimersByTimeAsync(1001)
    expect(done).toBe(true)
    expect(swap).toHaveBeenCalledTimes(1)
  })

  it('does not swap twice when the trip swaps and then hangs', async () => {
    vi.useFakeTimers()
    const swap = vi.fn()
    void guardedTrip((s) => {
      s()
      return new Promise<void>(() => {})
    }, swap, 1000)
    await vi.advanceTimersByTimeAsync(1001)
    expect(swap).toHaveBeenCalledTimes(1)
  })
})
