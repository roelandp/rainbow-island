/**
 * Runs a trip so the game can never get stuck on it: `swap` (the save follows the trip)
 * runs exactly once, also when the animation fails or hangs, and the returned promise
 * always settles, at the latest after `timeoutMs`.
 */
export function guardedTrip(start: (swap: () => void) => Promise<void>, swap: () => void, timeoutMs: number): Promise<void> {
  let swapped = false
  const once = () => {
    if (swapped) return
    swapped = true
    swap()
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, timeoutMs)
  })
  const run = Promise.resolve()
    .then(() => start(once))
    .catch((err) => console.error(err))
  return Promise.race([run, timeout]).finally(() => {
    clearTimeout(timer)
    once()
  })
}
