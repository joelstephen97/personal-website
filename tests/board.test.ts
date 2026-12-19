import { describe, expect, it } from 'vitest'
import { build, GROUP, order, shape, stepName } from '@/lib/board/flow'
import { Grid } from '@/lib/board/grid'
import { History } from '@/lib/board/history'

const big = build(10_000), small = build(1_000)

describe('the 10,000 steps', () => {
  it('are all there, connected, and never on top of each other', () => {
    expect(big.n).toBe(10_000)
    const touched = new Set(big.lines.subarray(0, big.m * 2))
    expect(touched.size).toBe(10_000)
    const seen = new Set<string>()
    for (let i = 0; i < big.n; i++) seen.add(`${big.x[i]},${big.y[i]}`)
    expect(seen.size).toBe(10_000)
  })
  it('run from left to right', () => {
    for (let k = 0; k < big.m; k++) expect(big.hx[big.lines[k * 2]!]!).toBeLessThan(big.hx[big.lines[k * 2 + 1]!]!)
  })
  it('are the same steps however many are shown', () => {
    for (let g = 0; g < 3; g++) for (let i = 0; i < GROUP; i++) {
      const a = g * GROUP, b = a + i
      expect(small.hx[b]! - small.hx[a]!).toBe(big.hx[b]! - big.hx[a]!)
      expect(stepName(b)).toBeTruthy()
    }
  })
  it('are laid out with fewer crossings than they came with', () => {
    let before = 0, after = 0
    for (let g = 0; g < 40; g++) {
      before += order(shape(g), 0).crossings
      after += order(shape(g)).crossings
    }
    expect(after).toBeLessThan(before * 0.35)
  })
})

describe('the grid', () => {
  it('finds exactly what a full search finds, also after steps have moved', () => {
    const g = new Grid(big.n), x = big.x.slice(), y = big.y.slice(), out = new Uint32Array(big.n)
    for (let i = 0; i < big.n; i++) g.put(i, x[i]!, y[i]!)
    for (let i = 0; i < big.n; i += 7) { x[i] = -3000 + i; y[i] = 5000 - i; g.put(i, x[i]!, y[i]!) }
    for (const [a, b, c, d] of [[0, 0, 900, 700], [-4000, -4000, 500, 5200], [5000, 3000, 5001, 3001], [-1e5, -1e5, 1e5, 1e5]] as const) {
      const inside = (i: number) => x[i]! >= a && x[i]! <= c && y[i]! >= b && y[i]! <= d
      const n = g.find(a, b, c, d, out)
      const got = [...out.subarray(0, n)].filter(inside).toSorted((p, q) => p - q)
      expect(new Set(out.subarray(0, n)).size).toBe(n)
      expect(got).toEqual(Array.from({ length: big.n }, (_, i) => i).filter(inside))
    }
  })
})

describe('undo', () => {
  it('goes back and forward, and forgets what was undone once something new happens', () => {
    const h = new History(3)
    let v = 0
    const set = (to: number) => { const from = v; v = to; h.add({ undo: () => (v = from), redo: () => (v = to) }) }
    set(1); set(2)
    h.undo(); expect(v).toBe(1)
    h.redo(); expect(v).toBe(2)
    h.undo(); set(5); expect(h.redo()).toBe(false)
    for (const k of [6, 7, 8]) set(k)
    while (h.undo());
    expect(v).toBe(5)
  })
})
