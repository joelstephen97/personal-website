/** Where a line leaves one card, where it enters the next, and the bends between. */
export type Pt = { x: number; y: number }
export type Rect = Pt & { w: number; h: number }
export type Side = 'right' | 'left' | 'bottom' | 'top'
/** `side` meets a card halfway down. `head` meets it at its title. `tree` runs down the left edge and turns in. */
export type Port = 'side' | 'head' | 'tree'

const HEAD = 28
const RAIL = 13
export type Corners = readonly [Pt, Pt, Pt, Pt]

/** How much room there is between two cards on each side of the first. */
const gaps = (a: Rect, b: Rect): Record<Side, number> => ({
  right: b.x - (a.x + a.w),
  bottom: b.y - (a.y + a.h),
  top: a.y - (b.y + b.h),
  left: a.x - (b.x + b.w),
})

const order = ['right', 'bottom', 'top', 'left'] as const

/**
 * Picks the side with room for a line, left to right if it can. A choice is kept until it runs out
 * of room or a better side clearly opens up, so a line never flickers between two.
 */
export function sideOf(a: Rect, b: Rect, last?: Side, u = 1): Side {
  const g = gaps(a, b)
  const keep = last && g[last] >= 12 * u
  for (const s of order) {
    if (keep && s === last) return last
    if (g[s] >= (keep ? 34 : 28) * u) return s
  }
  return (Object.keys(g) as Side[]).reduce((m, s) => (g[s] > g[m] ? s : m))
}

/** Always four points, so one route can melt into another by moving its points. */
export function corners(a: Rect, b: Rect, side: Side, port: Port, u = 1): Corners {
  if (port === 'tree') {
    const x = a.x + RAIL * u, y = b.y + Math.min(HEAD * u, b.h / 2)
    return [{ x, y: a.y + a.h }, { x, y }, { x: (x + b.x) / 2, y }, { x: b.x, y }]
  }
  if (side === 'right' || side === 'left') {
    const r = side === 'right'
    const at = (n: Rect) => n.y + (port === 'head' ? Math.min(HEAD * u, n.h / 2) : n.h / 2)
    const p = { x: r ? a.x + a.w : a.x, y: at(a) }, q = { x: r ? b.x : b.x + b.w, y: at(b) }
    const m = (p.x + q.x) / 2
    if (Math.abs(p.y - q.y) < 4) return [p, mix(p, q, 0.33), mix(p, q, 0.66), q]
    return [p, { x: m, y: p.y }, { x: m, y: q.y }, q]
  }
  const d = side === 'bottom'
  const p = { x: a.x + a.w / 2, y: d ? a.y + a.h : a.y }, q = { x: b.x + b.w / 2, y: d ? b.y : b.y + b.h }
  const m = (p.y + q.y) / 2
  if (Math.abs(p.x - q.x) < 4) return [p, mix(p, q, 0.33), mix(p, q, 0.66), q]
  return [p, { x: p.x, y: m }, { x: q.x, y: m }, q]
}

export const mix = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
export const melt = (a: Corners, b: Corners, t: number): Corners => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t)]

const n = (v: number) => Math.round(v * 10) / 10

/** The four points as an SVG path with rounded bends. */
export function trace(p: Corners, radius: number): string {
  let d = `M${n(p[0].x)} ${n(p[0].y)}`
  for (const i of [1, 2] as const) {
    const a = p[i - 1]!, c = p[i], b = p[i + 1]!
    const before = Math.hypot(c.x - a.x, c.y - a.y), after = Math.hypot(b.x - c.x, b.y - c.y)
    // The two bends share the middle stretch, so neither may take more than half of it.
    const r = Math.min(radius, i === 1 ? before : before / 2, i === 2 ? after : after / 2)
    if (r < 0.5) d += `L${n(c.x)} ${n(c.y)}`
    else {
      const s = mix(c, a, r / before), e = mix(c, b, r / after)
      d += `L${n(s.x)} ${n(s.y)}Q${n(c.x)} ${n(c.y)} ${n(e.x)} ${n(e.y)}`
    }
  }
  return `${d}L${n(p[3].x)} ${n(p[3].y)}`
}
