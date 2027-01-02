import { feel, jump, spring, step, type Spring } from '@/lib/canvas/spring'
import { sideOf, type Pt, type Rect, type Side } from '@/lib/canvas/wire'

/** The direction a line leaves a card in, for each side. */
const out: Record<Side, Pt> = { right: { x: 1, y: 0 }, left: { x: -1, y: 0 }, top: { x: 0, y: -1 }, bottom: { x: 0, y: 1 } }
const other: Record<Side, Side> = { right: 'left', left: 'right', top: 'bottom', bottom: 'top' }
const TURN = feel(0.5, 0.18), SWING = feel(0.55, 0.62)
const MOST = 190
const n = (v: number) => Math.round(v * 10) / 10

export const middle = (r: Rect): Pt => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 })
/** Where a ray from the middle of a card leaves it. As the direction turns, the point slides round the edge. */
export function edgeAt(r: Rect, x: number, y: number): Pt {
  const c = middle(r), k = Math.min(r.w / 2 / (Math.abs(x) || 1e-6), r.h / 2 / (Math.abs(y) || 1e-6))
  return { x: c.x + x * k, y: c.y + y * k }
}

/** A line with weight. Its ends slide round the cards to face each other, and its belly is always a little late. */
export class Rope {
  d = ''
  from: Pt = { x: 0, y: 0 }
  to: Pt = { x: 0, y: 0 }
  #side?: Side
  #a: [Spring, Spring] = [spring(1, TURN), spring(0, TURN)]
  #b: [Spring, Spring] = [spring(-1, TURN), spring(0, TURN)]
  #mid: [Spring, Spring] = [spring(0, SWING), spring(0, SWING)]
  #fresh = true
  #c: [Pt, Pt] = [this.from, this.to]

  /** Forget how it was moving. For a jump in time, or a line that was not on screen. */
  reset() {
    this.#fresh = true
  }

  /** Moves on by `dt` seconds. Returns false once it hangs still. `loose` is an end that is not plugged in. */
  move(a: Rect, b: Rect, dt: number, loose: Pt | null = null, sag = 0): boolean {
    const end: Rect = loose ? { ...loose, w: 0, h: 0 } : b
    this.#side = sideOf(a, end, this.#side)
    const s = out[this.#side], t = loose ? { x: 0, y: 0 } : out[other[this.#side]]
    const all = [...this.#a, ...this.#b]
    ;[s.x, s.y, t.x, t.y].forEach((v, i) => (all[i]!.to = v))
    if (this.#fresh) for (const v of all) jump(v, v.to)
    let busy = false
    for (const v of all) if (step(v, dt, 0.002)) busy = true
    const [ax, ay] = [this.#a[0].x, this.#a[1].x], [bx, by] = [this.#b[0].x, this.#b[1].x]
    this.from = edgeAt(a, ax, ay)
    this.to = loose ?? edgeAt(b, bx, by)
    const mx = (this.from.x + this.to.x) / 2, my = (this.from.y + this.to.y) / 2, far = Math.hypot(this.to.x - this.from.x, this.to.y - this.from.y)
    ;[mx, my + sag * Math.min(120, far * 0.35)].forEach((v, i) => {
      const m = this.#mid[i]!
      m.to = v
      if (this.#fresh) jump(m, v)
      if (step(m, dt, 0.05)) busy = true
    })
    this.#fresh = false
    const lag = (i: 0 | 1, at: number) => Math.max(-MOST, Math.min(MOST, this.#mid[i].x - at)) * 1.2
    const lx = lag(0, mx), ly = lag(1, my), reach = Math.max(28, far * 0.42)
    this.#c = [{ x: this.from.x + ax * reach + lx, y: this.from.y + ay * reach + ly }, { x: this.to.x + bx * reach + lx, y: this.to.y + by * reach + ly }]
    const [p, q] = this.#c
    this.d = `M${n(this.from.x)} ${n(this.from.y)}C${n(p.x)} ${n(p.y)} ${n(q.x)} ${n(q.y)} ${n(this.to.x)} ${n(this.to.y)}`
    return busy
  }

  /** A point on the line, so something can ride along it. */
  at(k: number): Pt {
    const r = 1 - k, [p, q] = this.#c, f = (m: 'x' | 'y') => r ** 3 * this.from[m] + 3 * r * r * k * p[m] + 3 * r * k * k * q[m] + k ** 3 * this.to[m]
    return { x: f('x'), y: f('y') }
  }
}
