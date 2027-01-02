/** One animation loop for the whole page. It only runs while something is moving. */
type Tick = (dt: number, now: number) => boolean

const live = new Set<Tick>()
let raf = 0
let last = 0

function frame(now: number) {
  // After a pause, carry on from where things were instead of leaping ahead. A frame can have begun before `run` was called, and time never goes backwards.
  const dt = Math.max(0, Math.min(0.034, (now - last) / 1000))
  last = now
  for (const tick of live) if (!tick(dt, now)) live.delete(tick)
  raf = live.size ? requestAnimationFrame(frame) : 0
}

export function run(tick: Tick) {
  live.add(tick)
  if (raf) return
  last = performance.now()
  raf = requestAnimationFrame(frame)
}

export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
