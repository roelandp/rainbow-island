import { describe, expect, it, vi } from 'vitest'
import { Animator } from './tween'

describe('Animator', () => {
  it('a callback that throws still settles its promise and keeps the others running', async () => {
    const anim = new Animator()
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    let settled = false
    void anim.run(1, () => {
      throw new Error('boom')
    }).then(() => (settled = true))
    let other = 0
    void anim.run(0.5, (k) => (other = k))
    anim.update(0.1)
    anim.update(0.5)
    await Promise.resolve()
    expect(settled).toBe(true)
    expect(other).toBe(1)
    spy.mockRestore()
  })
})
