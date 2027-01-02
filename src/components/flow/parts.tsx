'use client'
import { memo, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Handle, Position, ReactFlow, ReactFlowProvider, useInternalNode, useReactFlow, type Edge, type EdgeProps, type EdgeTypes, type InternalNode, type Node, type NodeProps, type NodeTypes, type ReactFlowInstance, type ReactFlowProps } from '@xyflow/react'
import '@xyflow/react/base.css'
import './flow.css'
import { run, still } from '@/lib/canvas/loop'
import { feel, spring, step } from '@/lib/canvas/spring'
import type { Pt, Rect } from '@/lib/canvas/wire'
import { Rope } from '@/lib/film/rope'
import { ariaLabelConfig, say } from './keys'

/** What the seven small canvases share. */
export type Chip = Node<{ name: string; hue: string; pins?: boolean; i?: number }, 'chip'>
export const chip = (id: string, name: string, hue: string, x: number, y: number, more: Partial<Chip> & { pins?: boolean } = {}): Chip => {
  const { pins, ...rest } = more
  return { id, type: 'chip', position: { x, y }, ariaLabel: name, data: { name, hue: `var(--${hue})`, pins }, ...rest }
}
const capital = (t: string) => t[0]!.toUpperCase() + t.slice(1)
export const line = (source: string, target: string, more: Partial<Edge> = {}): Edge => ({ id: `${source}>${target}`, source, target, type: 'rope', ariaLabel: `Line from ${capital(source)} to ${capital(target)}`, ...more })

/** A named thing with a colour. `children` go on top of it. */
export function Body({ data, children }: { data: Chip['data']; children?: ReactNode }) {
  return (
    <>
      <Handle type="target" position={Position.Left} className={data.pins ? 'pin-hole' : 'unseen'} isConnectable={!!data.pins} />
      <div className="chip" style={{ '--hue': data.hue } as CSSProperties}><i />{data.name}</div>
      <Handle type="source" position={Position.Right} className={data.pins ? 'pin-hole' : 'unseen'} isConnectable={!!data.pins} />
      {children}
    </>
  )
}
const ChipNode = memo(({ data }: NodeProps<Chip>) => <Body data={data} />)
ChipNode.displayName = 'ChipNode'

export const rectOf = (n: InternalNode): Rect => ({ ...n.internals.positionAbsolute, w: n.measured.width ?? 0, h: n.measured.height ?? 0 })

/** A line that hangs between two nodes. React says where the nodes are, and the rope decides how to get there. */
export function useRope(a: Rect | undefined, b: Rect | undefined, sag = 0) {
  const path = useRef<SVGPathElement>(null), at = useRef({ a, b, sag })
  const [rope] = useState(() => new Rope())
  const [tick] = useState(() => (dt: number) => {
    const { a, b, sag } = at.current
    if (!a || !b || !path.current) return false
    const busy = rope.move(a, b, still() ? 1 : dt, null, sag)
    path.current.setAttribute('d', rope.d)
    return busy
  })
  useLayoutEffect(() => {
    at.current = { a, b, sag }
    run(tick)
  })
  return path
}
function RopeEdge({ source, target, data }: EdgeProps) {
  const a = useInternalNode(source), b = useInternalNode(target)
  const path = useRope(a && rectOf(a), b && rectOf(b))
  return <path ref={path} className="strand" data-doubt={data?.doubt ? '' : undefined} />
}

export const nodeTypes: NodeTypes = { chip: ChipNode }
export const edgeTypes: EdgeTypes = { rope: RopeEdge }

/** Sends nodes to new places on springs. A node that somebody is holding stays in their hand. */
export function glide(flow: ReactFlowInstance<never, never> | ReactFlowInstance, to: Record<string, Pt>, done?: () => void) {
  const f = flow as ReactFlowInstance, how = feel(0.5, 0.22)
  const all = Object.entries(to).flatMap(([id, p], i) => {
    const n = f.getNode(id)
    if (!n) return []
    const x = spring(n.position.x, how), y = spring(n.position.y, how)
    x.to = p.x
    y.to = p.y
    return [{ id, x, y, wait: i * 0.03 }]
  })
  run((dt) => {
    let busy = false
    for (const n of all) {
      if ((n.wait -= dt) > 0) { busy = true; continue }
      const d = still() ? 10 : dt
      if ([step(n.x, d, 0.05), step(n.y, d, 0.05)].includes(true)) busy = true
    }
    const at = new Map(all.map((n) => [n.id, { x: n.x.x, y: n.y.x }]))
    f.setNodes((ns) => ns.map((n) => (at.has(n.id) && !n.dragging ? { ...n, position: at.get(n.id)! } : n)))
    if (!busy) done?.()
    return busy
  })
}

/** A card that is dropped outside the picture comes back to the edge of it. */
function bring(flow: ReactFlowInstance, el: Element, n: Node) {
  const r = el.getBoundingClientRect(), a = flow.screenToFlowPosition({ x: r.left + 10, y: r.top + 10 }), b = flow.screenToFlowPosition({ x: r.right - 10, y: r.bottom - 10 })
  const w = n.measured?.width ?? 0, h = n.measured?.height ?? 0, [ox, oy] = n.origin ?? [0, 0]
  const x = Math.max(a.x + ox * w, Math.min(b.x - (1 - ox) * w, n.position.x)), y = Math.max(a.y + oy * h, Math.min(b.y - (1 - oy) * h, n.position.y))
  if (!n.parentId && (x !== n.position.x || y !== n.position.y)) glide(flow, { [n.id]: { x, y } })
}

/** Puts the keyboard on a card, without moving the page. */
export const focusOn = (root: Element | null | undefined, id: string) => setTimeout(() => root?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus({ preventScroll: true }), 60)

/** A small canvas that leaves the page alone: the wheel and a finger on the background still scroll it. `keys` says how to use it without a mouse. */
export function Small<N extends Node>({ name, hint, keys = say, tools, children, ...rest }: ReactFlowProps<N> & { name: string; hint: string; keys?: string; tools?: ReactNode }) {
  const flow = useReactFlow(), box = useRef<HTMLDivElement>(null)
  /** Somebody who came here with Tab is told about the keys, until there is news. */
  const [first] = useState(hint), [tabbed, setTabbed] = useState(false), help = tabbed && hint === first
  /** Each canvas describes itself to screen readers, so each needs a name of its own. */
  const id = useId()
  return (
    <figure className="lift overflow-hidden rounded-[1.125rem] bg-card">
      <div
        ref={box} className="demo h-[21rem] bg-background"
        onFocus={(e) => setTabbed((e.target as Element).matches('.react-flow__node:focus-visible'))} onBlur={() => setTabbed(false)}
        onKeyUp={(e) => e.key.startsWith('Arrow') && flow.getNodes().forEach((n) => n.selected && box.current && bring(flow, box.current, n))}
      >
        <ReactFlow<N>
          id={id} aria-label={name} ariaLabelConfig={{ ...ariaLabelConfig, 'node.a11yDescription.default': keys }} edgesFocusable={false} autoPanOnNodeFocus={false}
          nodeTypes={nodeTypes} edgeTypes={edgeTypes} fitView fitViewOptions={{ padding: '12%', maxZoom: 1.15 }} minZoom={0.05}
          panOnDrag={false} zoomOnScroll={false} zoomOnPinch={false} zoomOnDoubleClick={false} preventScrolling={false} nodesConnectable={false} selectionKeyCode={null} deleteKeyCode={null}
          autoPanOnNodeDrag={false} autoPanOnConnect={false} defaultEdgeOptions={{ type: 'rope' }} onNodeDragStop={(_, n) => setTimeout(() => box.current && bring(flow, box.current, flow.getNode(n.id) ?? n), 30)}
          {...rest}
        >
          {children}
        </ReactFlow>
      </div>
      <figcaption className="flex min-h-15 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t px-4 py-2 text-[.9375rem] leading-[1.4] text-muted-foreground"><span className={help ? 'sr-only' : 'min-w-0 flex-1 basis-32'} aria-live="polite">{hint}</span>{help && <span className="min-w-0 flex-1 basis-32" aria-hidden>{keys}</span>}{tools}</figcaption>
    </figure>
  )
}
export const Stage = ReactFlowProvider

/** A phone is tall and narrow, so each demo has a second set of places there. */
export const place = <N extends Node>(nodes: N[], at: Record<string, [number, number]>) => nodes.map((n) => (at[n.id] ? { ...n, position: { x: at[n.id]![0], y: at[n.id]![1] } } : n))
