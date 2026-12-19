/** The browser's cubic-bezier easing, for motion that JavaScript drives. Overshoot is allowed. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, t: number) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let lo = 0, hi = 1
    for (let i = 0; i < 18; i++) {
      const t = (lo + hi) / 2
      if (at(x1, x2, t) < x) lo = t
      else hi = t
    }
    return at(y1, y2, (lo + hi) / 2)
  }
}

export const out = bezier(0.2, 0.8, 0.2, 1)
/** A hand speeds up and slows down differently in each direction, so its path bends a little. */
export const reachX = bezier(0.5, 0, 0.15, 1)
export const reachY = bezier(0.3, 0, 0.25, 1)
/** Lands with a small overshoot, like something set down on a desk. */
export const put = bezier(0.25, 1.28, 0.4, 1)
