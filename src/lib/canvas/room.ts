import type { Pt, Rect } from './wire'

export type Bounds = { l: number; t: number; r: number; b: number }
export type Push = 'l' | 'r' | 't' | 'b'
type Item = Rect & { id: string }

const away: Record<Push, (fixed: Rect, n: Rect, gap: number) => Pt> = {
  l: (f, n, g) => ({ x: f.x - g - n.w, y: n.y }),
  r: (f, n, g) => ({ x: f.x + f.w + g, y: n.y }),
  t: (f, n, g) => ({ x: n.x, y: f.y - g - n.h }),
  b: (f, n, g) => ({ x: n.x, y: f.y + f.h + g }),
}
const hits = (a: Rect, b: Rect, g: number) => a.x < b.x + b.w + g && b.x < a.x + a.w + g && a.y < b.y + b.h + g && b.y < a.y + a.h + g

/**
 * Every card that is in the way of `fixed` steps aside, and so does anything it would then bump into.
 * `last` remembers which way each card stepped, so it keeps going that way while the pointer wanders.
 */
export function makeRoom(fixed: Item, others: Item[], gap: number, bounds: Bounds, last: Map<string, Push>): Map<string, Pt> {
  const at = new Map(others.map((o) => [o.id, { ...o }]))
  const moved = new Map<string, Pt>()
  const ways = new Map<string, Push>()
  const queue = [fixed.id]
  for (let i = 0; i < queue.length && i < 80; i++) {
    // Read where it is now: a card further up the queue may have moved it again.
    const p = at.get(queue[i]!) ?? fixed
    for (const n of at.values()) {
      if (n.id === p.id || !hits(p, n, gap - 0.5)) continue
      // A card pushed by another card carries on in the same direction, so nothing is pushed back and forth.
      const way = ways.get(p.id) ?? cheapest(p, n, gap, bounds, last.get(n.id))
      const to = away[way](p, n, gap)
      ways.set(n.id, way)
      moved.set(n.id, to)
      at.set(n.id, { ...n, ...to })
      queue.push(n.id)
    }
  }
  last.clear()
  ways.forEach((w, id) => last.set(id, w))
  return moved
}

function cheapest(f: Rect, n: Rect, gap: number, b: Bounds, last?: Push): Push {
  let best: Push = 'b', low = Infinity
  for (const way of ['t', 'b', 'l', 'r'] as const) {
    const to = away[way](f, n, gap)
    const out = Math.max(0, b.l - to.x) + Math.max(0, to.x + n.w - b.r) + Math.max(0, b.t - to.y) + Math.max(0, to.y + n.h - b.b)
    const cost = (Math.abs(to.x - n.x) + Math.abs(to.y - n.y)) * (way === last ? 0.55 : 1) + out * 4
    if (cost < low) [best, low] = [way, cost]
  }
  return best
}
