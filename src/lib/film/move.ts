import type { Pt } from '@/lib/canvas/wire'

/** Motion written as functions of time. The same moment always looks the same, so a film can be paused, searched and played backwards. */
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
/** How far `t` is between two moments, from 0 to 1. */
export const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k
export const between = (a: Pt, b: Pt, k: number): Pt => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) })
/** Slow, fast, slow. A higher power waits longer and then goes faster. */
export const ease = (k: number, power = 3) => (k < 0.5 ? (2 * k) ** power / 2 : 1 - (2 - 2 * k) ** power / 2)
export const rise = (k: number) => 1 - (1 - k) ** 3
/** Up and back down again. */
export const hump = (k: number) => Math.sin(Math.PI * clamp(k))

/** A spring from 0 to 1, solved instead of simulated. It passes 1 and comes back, like something with weight. */
export function springy(t: number, seconds = 0.6, bounce = 0.3) {
  if (t <= 0) return 0
  const w = (2 * Math.PI) / (seconds * 1.2), z = clamp(1 - bounce, 0.05, 0.999), d = w * Math.sqrt(1 - z * z)
  return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t))
}

/** What the camera sees: the middle, and how wide. */
export type Shot = Pt & { w: number }
const RHO = 1.3

/**
 * The shortest-feeling way between two shots: pull back, travel, push in, all at one apparent speed.
 * From "Smooth and efficient zooming and panning" by Jarke van Wijk and Wim Nuij.
 */
export function fly(a: Shot, b: Shot, k: number): Shot {
  const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, r2 = RHO * RHO
  if (d2 < 1e-6 * a.w * a.w) return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: a.w * (b.w / a.w) ** k }
  const d = Math.sqrt(d2)
  const bend = (w: number, sign: number) => {
    const v = (b.w ** 2 - a.w ** 2 + sign * r2 * r2 * d2) / (2 * w * r2 * d)
    return Math.log(Math.sqrt(v * v + 1) - v)
  }
  const r0 = bend(a.w, 1), s = (k * (bend(b.w, -1) - r0)) / RHO, c = Math.cosh(r0)
  const u = (a.w / (r2 * d)) * (c * Math.tanh(RHO * s + r0) - Math.sinh(r0))
  return { x: a.x + u * dx, y: a.y + u * dy, w: (a.w * c) / Math.cosh(RHO * s + r0) }
}
