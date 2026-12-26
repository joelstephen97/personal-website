import { beforeAll, describe, expect, it } from 'vitest'
import { columns, gather, learnToPlace, stack, type Box, type Edge } from '@/lib/canvas/layout'
import { makeRoom, type Push } from '@/lib/canvas/room'
import { feel, spring, step } from '@/lib/canvas/spring'
import { corners, sideOf, trace, type Rect } from '@/lib/canvas/wire'

const hit = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

describe('spring', () => {
  it('lands exactly on its target and then stops', () => {
    const s = spring(0, feel(0.5, 0.3))
    s.to = 100
    let frames = 0
    while (step(s, 1 / 60, 0.05) && frames < 600) frames++
    expect(s.x).toBe(100)
    expect(s.v).toBe(0)
    expect(frames).toBeLessThan(120)
  })

  it('gives the same path at 60 and 144 frames a second', () => {
    const at = (fps: number) => {
      const s = spring(0, feel(0.5, 0.3))
      s.to = 100
      for (let t = 0; t < 0.25 - 1e-9; t += 1 / fps) step(s, 1 / fps)
      return s.x
    }
    expect(Math.abs(at(60) - at(120))).toBeLessThan(2)
  })
})

describe('lines', () => {
  const a = { x: 0, y: 0, w: 100, h: 50 }

  it('leave from the side that faces the other card', () => {
    expect(sideOf(a, { x: 200, y: 0, w: 100, h: 50 })).toBe('right')
    expect(sideOf(a, { x: 0, y: 200, w: 100, h: 50 })).toBe('bottom')
    expect(sideOf(a, { x: 0, y: -200, w: 100, h: 50 })).toBe('top')
    expect(sideOf(a, { x: -300, y: 0, w: 100, h: 50 })).toBe('left')
  })

  it('keep their side while there is still room, so they do not flicker', () => {
    const b = { x: 120, y: 200, w: 100, h: 50 }
    expect(sideOf(a, b, 'right')).toBe('right')
    expect(sideOf(a, b)).toBe('bottom')
  })

  it('start on one card and end on the other', () => {
    const p = corners(a, { x: 200, y: 120, w: 100, h: 50 }, 'right', 'side')
    expect(p[0]).toEqual({ x: 100, y: 25 })
    expect(p[3]).toEqual({ x: 200, y: 145 })
    expect(trace(p, 18)).toMatch(/^M100 25L.*Q.*Q.*L200 145$/)
  })
})

describe('making room', () => {
  const bounds = { l: 0, t: 0, r: 1200, b: 700 }
  const grid = Array.from({ length: 12 }, (_, i) => ({ id: `c${i}`, x: (i % 4) * 240, y: Math.floor(i / 4) * 120, w: 220, h: 100 }))

  it('never leaves a card under the one being held', () => {
    for (let x = -50; x < 1000; x += 37) {
      for (let y = -50; y < 400; y += 41) {
        const held = { id: 'held', x, y, w: 220, h: 100 }
        const moved = makeRoom(held, grid, 14, bounds, new Map<string, Push>())
        for (const g of grid) expect(hit(held, { ...g, ...moved.get(g.id) }), `${g.id} under the card at ${x},${y}`).toBe(false)
      }
    }
  })

  it('never pushes two cards on top of each other', () => {
    for (let x = -50; x < 1000; x += 37) {
      for (let y = -50; y < 400; y += 41) {
        const moved = makeRoom({ id: 'held', x, y, w: 220, h: 100 }, grid, 14, bounds, new Map<string, Push>())
        const all = grid.map((g) => ({ ...g, ...moved.get(g.id) }))
        all.forEach((c, i) => all.slice(i + 1).forEach((d) => expect(hit(c, d), `${c.id} on ${d.id} with the card at ${x},${y}`).toBe(false)))
      }
    }
  })

  it('leaves everything alone when nothing is in the way', () => {
    expect(makeRoom({ id: 'held', x: 0, y: 900, w: 220, h: 100 }, grid, 14, bounds, new Map()).size).toBe(0)
  })
})

describe('layout', () => {
  beforeAll(learnToPlace)
  const boxes: Box[] = [{ id: 'a', w: 200, h: 120 }, ...['b', 'c', 'd'].map((id) => ({ id, w: 220, h: 90 }))]
  const edges: Edge[] = [['a', 'b'], ['a', 'c'], ['a', 'd']]

  it('reads left to right and top to bottom, in the order it was written', () => {
    const at = columns(boxes, edges, { x: 10, y: 20, across: 40, between: 12 })
    expect(at.a!.x).toBe(10)
    expect(at.b!.x).toBe(250)
    expect(at.b!.y).toBeLessThan(at.c!.y)
    expect(at.c!.y).toBeLessThan(at.d!.y)
    expect(Math.min(...Object.values(at).map((p) => p.y))).toBe(20)
  })

  it('gathers children without overlap and inside the frame', () => {
    const at = columns(boxes.slice(0, 1), [], { x: 0, y: 0, h: 400, across: 40, between: 12 })
    gather(at, boxes, edges, { x: 300, y: 0, h: 400, between: 12 })
    expect(at.c!.y - at.b!.y).toBeGreaterThanOrEqual(102)
    expect(at.d!.y + 90).toBeLessThanOrEqual(400)
  })

  it('stacks in order', () => {
    const at = stack(boxes, { x: 0, y: 0, h: 600, step: 22, between: 10 })
    expect(at.b!.x).toBe(22)
    expect(at.b!.y).toBe(at.a!.y + 130)
  })
})
