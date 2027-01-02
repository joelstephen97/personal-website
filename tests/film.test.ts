import { describe, expect, it, vi } from 'vitest'
import { run } from '@/lib/canvas/loop'
import { chapterAt, chapters, cuts, DOTS, frame, LENGTH, linkId, links, stepIds, type Cut } from '@/lib/film/film'
import { cast } from '@/lib/film/director'
import { along } from '@/lib/film/word'
import { fly, springy } from '@/lib/film/move'
import { Rope } from '@/lib/film/rope'

const times = Array.from({ length: Math.round(LENGTH * 20) + 1 }, (_, i) => i / 20)
const shapes: [string, Cut, number][] = [['wide', cuts.wide, 16 / 10], ['tall', cuts.tall, 10 / 16]]
const numbers = (v: unknown): number[] => (typeof v === 'number' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(numbers) : [])

describe.each(shapes)('the film, %s', (_, cut, ratio) => {
  it('looks the same at the same time, whichever way you got there', () => {
    const once = JSON.stringify(frame(20, cut, ratio))
    for (const t of [3, 31, 11]) frame(t, cut, ratio)
    expect(JSON.stringify(frame(20, cut, ratio))).toBe(once)
  })
  it('never puts anything nowhere', () => {
    for (const t of times) for (const n of numbers(frame(t, cut, ratio))) if (!Number.isFinite(n)) throw new Error(`Not a number at ${t}`)
  })
  it('ends where it starts, so it can go round', () => {
    const a = frame(0, cut, ratio), b = frame(LENGTH, cut, ratio)
    expect(b.shot.x).toBeCloseTo(a.shot.x, 0)
    expect(b.shot.w / a.shot.w).toBeCloseTo(1, 2)
    b.dots.forEach((d, i) => expect(Math.hypot(d.x - a.dots[i]!.x, d.y - a.dots[i]!.y) / a.shot.w).toBeLessThan(0.01))
  })
  it('has no cuts: the camera never jumps', () => {
    for (let i = 1; i < times.length; i++) {
      const a = frame(times[i - 1]!, cut, ratio).shot, b = frame(times[i]!, cut, ratio).shot
      expect(Math.hypot(a.x - b.x, a.y - b.y) / Math.max(a.w, b.w), `at ${times[i]}`).toBeLessThan(0.12)
      expect(Math.abs(Math.log(b.w / a.w)), `at ${times[i]}`).toBeLessThan(0.45)
    }
  })
  it('runs the steps in the order of the lines', () => {
    const done = Object.fromEntries(stepIds.map((id) => [id, times.find((t) => frame(t, cut, ratio).steps[id].state === 'done')!]))
    for (const [a, b] of links) expect(done[a]!, linkId(a, b)).toBeLessThan(done[b]!)
  })
  it('has the nodes and edges that the page says it has', () => {
    const { nodes, edges } = cast(cut)
    expect(nodes.filter((n) => n.type !== 'step')).toHaveLength(DOTS)
    expect([DOTS, edges.filter((e) => e.type === 'thread').length, nodes.filter((n) => n.type === 'step').length]).toEqual([120, 119, 6])
  })
})

describe('what moves it', () => {
  it('never runs backwards, even when a frame began before the animation was started', () => {
    const frames: FrameRequestCallback[] = [], steps: number[] = []
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f))
    const began = performance.now() - 8
    run((dt) => steps.push(dt) < 2)
    frames.shift()!(began)
    frames.shift()!(began + 16)
    vi.unstubAllGlobals()
    expect(steps[0]).toBe(0)
    expect(steps[1]).toBeCloseTo(0.016, 3)
  })
  it('has chapters in order, and knows which one it is in', () => {
    expect(chapters.map((c) => c.at)).toEqual(chapters.map((c) => c.at).toSorted((a, b) => a - b))
    chapters.forEach((c, i) => expect(chapterAt(c.at)).toBe(i))
  })
  it('writes the word with even steps', () => {
    const n = 480, p = Array.from({ length: n + 1 }, (_, i) => along(i / n)), d = p.slice(1).map((q, i) => Math.hypot(q.x - p[i]!.x, q.y - p[i]!.y)).toSorted((a, b) => a - b)
    // Straight across a sharp turn is shorter than along it, so only the long side has a hard limit.
    expect(d.at(-1)! / d[n / 2]!).toBeLessThan(1.05)
    expect(d[Math.floor(n * 0.05)]! / d[n / 2]!).toBeGreaterThan(0.9)
  })
  it('flies from one shot to another exactly, and out on the way', () => {
    const a = { x: 0, y: 0, w: 100 }, b = { x: 5000, y: 0, w: 100 }
    for (const [k, to] of [[0, a], [1, b]] as const) { const s = fly(a, b, k); expect(s.x).toBeCloseTo(to.x, 3); expect(s.w).toBeCloseTo(100, 3) }
    expect(fly(a, b, 0.5).w).toBeGreaterThan(400)
  })
  it('springs past the end and settles on it', () => {
    expect(springy(0, 0.5, 0.3)).toBe(0)
    expect(springy(3, 0.5, 0.3)).toBeCloseTo(1, 3)
    expect(Math.max(...Array.from({ length: 60 }, (_, i) => springy(i / 40, 0.5, 0.3)))).toBeGreaterThan(1.01)
  })
  it('lets a rope come to rest', () => {
    const r = new Rope(), a = { x: 0, y: 0, w: 100, h: 50 }, b = { x: 300, y: 80, w: 100, h: 50 }
    r.move(a, b, 1 / 60, null, 1)
    let n = 0
    while (r.move(a, { ...b, x: 500 }, 1 / 60, null, 1) && n < 600) n++
    expect(n).toBeGreaterThan(5)
    expect(n).toBeLessThan(600)
    expect(r.d).not.toMatch(/NaN|undefined/)
  })
})
