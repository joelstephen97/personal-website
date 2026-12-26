import type { Pt } from './wire'

/** Only a wide screen has cards to place, so a phone never downloads the library that places them. */
let dagre: typeof import('@dagrejs/dagre') | undefined
export const canPlace = () => dagre !== undefined
export const learnToPlace = async () => void (dagre ??= await import('@dagrejs/dagre'))

export type Box = { id: string; w: number; h: number }
export type Edge = readonly [from: string, to: string]
export type Places = Record<string, Pt>
type Frame = {
  x: number
  y: number
  /** With a height, the graph is centred in it. */
  h?: number
  /** Space between columns, and between cards in a column. */
  across: number
  between: number
}

const ROOT = ' root'

/** Dagre decides where every card goes: left to right, in columns. */
export function columns(boxes: Box[], edges: readonly Edge[], f: Frame): Places {
  if (!dagre) throw new Error('Wait for learnToPlace first')
  const has = new Set(boxes.map((b) => b.id))
  const inner = edges.filter(([a, b]) => has.has(a) && has.has(b))
  const g = new dagre.graphlib.Graph()
  g.setGraph({ rankdir: 'LR', ranksep: f.across, nodesep: f.between })
  g.setDefaultEdgeLabel(() => ({}))
  for (const b of boxes) g.setNode(b.id, { width: b.w, height: b.h })
  for (const [a, b] of inner) g.setEdge(a, b)

  // Separate branches hang off one unseen root, so dagre keeps them in order too.
  const fed = new Set(inner.map(([, b]) => b))
  const tops = boxes.filter((b) => !fed.has(b.id))
  const links: Edge[] = [...inner]
  if (tops.length > 1) {
    g.setNode(ROOT, { width: 1, height: 1 })
    for (const t of tops) {
      g.setEdge(ROOT, t.id)
      links.push([ROOT, t.id])
    }
  }
  dagre.layout(g)

  const y = (id: string) => (g.node(id) as Pt).y
  // Dagre may stack a column bottom to top. Mirrored, it is just as valid and reads in the order it was written.
  let order = 0
  links.forEach(([a, b], i) => {
    for (const [c, d] of links.slice(i + 1)) if (a === c) order += Math.sign(y(d) - y(b))
  })
  const flip = order < 0 ? -1 : 1

  // Dagre gives centres. The canvas wants top-left corners.
  const raw = boxes.map((b) => ({ id: b.id, x: (g.node(b.id) as Pt).x - b.w / 2, y: y(b.id) * flip - b.h / 2, h: b.h }))
  const left = Math.min(...raw.map((r) => r.x)), top = Math.min(...raw.map((r) => r.y))
  const tall = Math.max(...raw.map((r) => r.y + r.h)) - top
  const down = f.y - top + (f.h ? Math.max(0, (f.h - tall) / 2) : 0)
  return Object.fromEntries(raw.map((r) => [r.id, { x: r.x - left + f.x, y: r.y + down }]))
}

/** Gathers each card's children around its middle, in order, without any of them overlapping. */
export function gather(at: Places, boxes: Box[], edges: readonly Edge[], f: { x: number; y: number; h: number; between: number }) {
  const size = new Map(boxes.map((b) => [b.id, b]))
  const placed: string[] = []
  let y = f.y
  for (const id of [...new Set(edges.map(([a]) => a))].sort((a, b) => at[a]!.y - at[b]!.y)) {
    const kids = edges.filter(([a]) => a === id).map(([, b]) => b)
    const tall = kids.reduce((s, k) => s + size.get(k)!.h + f.between, -f.between)
    y = Math.max(y, at[id]!.y + size.get(id)!.h / 2 - tall / 2)
    for (const k of kids) {
      at[k] = { x: f.x, y }
      y += size.get(k)!.h + f.between
      placed.push(k)
    }
  }
  // Anything past the bottom moves back up, and nudges its neighbours only if it has to.
  let floor = f.y + f.h
  for (const k of placed.reverse()) {
    at[k]!.y = Math.min(at[k]!.y, floor - size.get(k)!.h)
    floor = at[k]!.y - f.between
  }
  return at
}

/** One card under the next, each child stepped in. */
export function stack(boxes: Box[], f: { x: number; y: number; h: number; step: number; between: number }): Places {
  const tall = boxes.reduce((s, b) => s + b.h + f.between, -f.between)
  let y = f.y + Math.max(0, (f.h - tall) / 2)
  return Object.fromEntries(boxes.map((b, i) => {
    const p = { x: f.x + (i ? f.step : 0), y }
    y += b.h + f.between
    return [b.id, p]
  }))
}
