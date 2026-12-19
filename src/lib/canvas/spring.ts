/** One number on a spring. Set `to`, call `step` every frame, read `x`. */
export type Spring = { x: number; v: number; to: number; k: number; c: number }
export type Feel = readonly [stiffness: number, damping: number]

/** The same two dials Motion uses: how long it looks, and how much it bounces. */
export const feel = (seconds: number, bounce: number): Feel => {
  const root = (2 * Math.PI) / (seconds * 1.2)
  return [root * root, 2 * Math.min(1, Math.max(0.05, 1 - bounce)) * root]
}

export const spring = (x: number, [k, c]: Feel): Spring => ({ x, v: 0, to: x, k, c })

export const tune = (s: Spring, [k, c]: Feel) => {
  s.k = k
  s.c = c
}

export const jump = (s: Spring, x: number) => {
  s.x = s.to = x
  s.v = 0
}

/** Moves the spring on by `dt` seconds. Returns false once it has come to rest on its target. */
export function step(s: Spring, dt: number, rest = 0.01): boolean {
  if (s.x === s.to && s.v === 0) return false
  // Small fixed slices keep stiff springs stable, whatever the screen's refresh rate.
  for (let left = dt; left > 0; left -= 0.004) {
    const h = Math.min(left, 0.004)
    s.v += (-s.k * (s.x - s.to) - s.c * s.v) * h
    s.x += s.v * h
  }
  if (Math.abs(s.v) < rest * 8 && Math.abs(s.x - s.to) < rest) {
    jump(s, s.to)
    return false
  }
  return true
}
