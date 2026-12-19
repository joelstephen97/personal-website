/** The part of the screen that pins may use: `t` is its top, `b` its bottom, and so on. */
export type Frame = { l: number; t: number; r: number; b: number }
type Point = { x: number; y: number }

/** Where a pin for someone off screen belongs: the nearest point of the frame, and which way to point from there. As on a map. */
export function edge(to: Point, f: Frame) {
  const x = Math.min(f.r, Math.max(f.l, to.x)), y = Math.min(f.b, Math.max(f.t, to.y))
  return { x, y, turn: Math.atan2(to.y - y, to.x - x), side: to.y < f.t ? ('up' as const) : to.y > f.b ? ('down' as const) : ('level' as const) }
}

/** Puts pins next to each other without overlap, each as close as it can be to where it wants its middle. Gives their left edges. */
export function row(pins: { x: number; w: number }[], l: number, r: number, gap = 8) {
  const order = pins.map((_, i) => i).sort((a, b) => pins[a]!.x - pins[b]!.x)
  const at: number[] = []
  let from = l
  for (const i of order) {
    at[i] = Math.max(from, pins[i]!.x - pins[i]!.w / 2)
    from = at[i]! + pins[i]!.w + gap
  }
  let to = r
  for (const i of order.reverse()) {
    at[i] = Math.max(l, Math.min(at[i]!, to - pins[i]!.w))
    to = at[i]! - gap
  }
  return at
}
