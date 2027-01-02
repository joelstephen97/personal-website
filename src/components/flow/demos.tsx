'use client'
import { useRef, useState, type CSSProperties } from 'react'
import { EdgeToolbar, experimental_useOnNodesChangeMiddleware, getOutgoers, MiniMap, NodeToolbar, Position, SelectionMode, useConnection, useInternalNode, useNodeId, useOnSelectionChange, useReactFlow, ViewportPortal, type Connection, type ConnectionLineComponentProps, type Edge, type EdgeProps, type MiniMapNodeProps, type Node, type NodeChange, type NodeProps } from '@xyflow/react'
import { Button } from '@/components/ui/button'
import { still } from '@/lib/canvas/loop'
import { PHONE, useMedia } from '@/lib/media'
import { say } from './keys'
import { Body, chip, edgeTypes, focusOn, glide, line, nodeTypes, place, rectOf, Small, Stage, useRope, type Chip } from './parts'

type Guide = { x?: number; y?: number; from: number; to: number }
const NEAR = 8
/** An arrow key moves a card by 5. With more reach than half of that, a line would never let it go. */
const KEY_NEAR = 2.6

/** Magnet: a drag is corrected before the canvas hears about it. */
function Magnet() {
  const flow = useReactFlow<Chip>()
  const [guides, setGuides] = useState<Guide[]>([])
  const held = useRef(false), timer = useRef(0)
  experimental_useOnNodesChangeMiddleware<Chip>((changes) => {
    const c = changes.find((x): x is Extract<NodeChange<Chip>, { type: 'position' }> => x.type === 'position' && !!x.position && x.dragging !== undefined)
    if (!c?.position) return changes
    const me = flow.getInternalNode(c.id)!, w = me.measured.width!, h = me.measured.height!, found: Guide[] = []
    const at = { ...c.position }, byKey = !c.dragging && !held.current
    held.current = !!c.dragging
    for (const axis of ['x', 'y'] as const) {
      const size = axis === 'x' ? w : h, other = axis === 'x' ? 'y' : 'x'
      let best = byKey ? KEY_NEAR : NEAR
      let guide: Guide | undefined
      for (const n of flow.getNodes()) {
        if (n.id === c.id) continue
        const r = rectOf(flow.getInternalNode(n.id)!), long = axis === 'x' ? r.w : r.h
        for (const k of [0, 0.5, 1]) {
          const to = r[axis] + long * k, off = to - (c.position[axis] + size * k)
          if (Math.abs(off) >= best) continue
          best = Math.abs(off)
          at[axis] = c.position[axis] + off
          const a = Math.min(r[other], c.position[other]) - 18, b = Math.max(r[other] + (axis === 'x' ? r.h : r.w), c.position[other] + (axis === 'x' ? h : w)) + 18
          guide = { [axis]: to, from: a, to: b }
        }
      }
      if (guide) found.push(guide)
    }
    setGuides(c.dragging || byKey ? found : [])
    clearTimeout(timer.current)
    if (byKey) timer.current = window.setTimeout(() => setGuides([]), 1200)
    return changes.map((x) => (x === c ? { ...c, position: at } : x))
  })
  return (
    <ViewportPortal>
      {guides.map((g, i) => <div key={i} className="guide" style={g.x !== undefined ? { left: g.x - 1, top: g.from, width: 2, height: g.to - g.from } : { top: g.y! - 1, left: g.from, height: 2, width: g.to - g.from }} />)}
    </ViewportPortal>
  )
}
const loose = [chip('a', 'Passport', 'pd', 0, 20), chip('b', 'Socks', 'wc', 210, 0), chip('c', 'Camera', 'sf', 400, 74), chip('d', 'Umbrella', 'violet', 40, 150), chip('e', 'Book', 'ss', 262, 176)]
const looseTall = place(loose, { a: [0, 14], b: [180, 0], c: [206, 104], d: [10, 128], e: [110, 214] })
export const MagnetDemo = () => <Stage><Small name="Five cards that line up with each other" defaultNodes={useMedia(PHONE) ? looseTall : loose} hint="Drag a card past the others. It lines up by itself."><Magnet /></Small></Stage>

/** Rope: the line you pull out has weight, and it knows where it may go. */
function Hanging({ fromX, fromY, toX, toY, connectionStatus }: ConnectionLineComponentProps) {
  const path = useRope({ x: fromX, y: fromY, w: 0, h: 0 }, { x: toX, y: toY, w: 0, h: 0 }, 1)
  return <><path ref={path} className="hanging" data-status={connectionStatus} /><circle cx={toX} cy={toY} r="6" fill="var(--ink)" /></>
}
/** Lights up the places a line may end, while there is a line. */
function Pinned({ data }: NodeProps<Chip>) {
  const id = useNodeId(), wanted = useConnection((c) => c.inProgress && c.fromNode.id !== id)
  return <div data-wanted={wanted ? '' : undefined}><Body data={{ ...data, pins: true }} /></div>
}
const pinTypes = { ...nodeTypes, chip: Pinned }
const trip = [chip('pack', 'Pack', 'pd', 0, 80), chip('taxi', 'Taxi', 'sf', 190, 0), chip('train', 'Train', 'wc', 190, 160), chip('plane', 'Plane', 'ai', 380, 80)]
const tripTall = place(trip, { pack: [0, 104], taxi: [124, 0], train: [124, 208], plane: [248, 104] })
function RopeFlow() {
  const phone = useMedia(PHONE), flow = useReactFlow(), base = 'Pull a line from a right pin to a left one.'
  const [hint, setHint] = useState(base), tried = useRef('')
  const label = (id: string) => trip.find((n) => n.id === id)!.data.name
  /** A connection is refused if it would lead back to where it started. */
  const loops = (c: Connection | Edge) => {
    const seen = new Set<string>(), nodes = flow.getNodes(), edges = flow.getEdges()
    const leads = (id: string): boolean => id === c.source || (!seen.has(id) && !!seen.add(id) && getOutgoers({ id }, nodes, edges).some((n) => leads(n.id)))
    return leads(c.target)
  }
  /** The same thing without a pull: the next line that isn't there yet, or a loop to be refused. */
  const next = () => {
    const edges = flow.getEdges(), to = (a: string, b: string): Connection => ({ source: a, target: b, sourceHandle: null, targetHandle: null })
    const c = [to('taxi', 'plane'), to('plane', 'pack'), to('pack', 'train'), to('train', 'plane')].find((x) => x.source !== tried.current && !edges.some((e) => e.source === x.source && e.target === x.target)) ?? to('plane', 'pack')
    const no = loops(c)
    tried.current = no ? c.source : ''
    if (!no) flow.addEdges(line(c.source, c.target))
    const names = `${label(c.source)} to ${label(c.target)}`
    setHint(no ? `${names}: refused, that would be a loop.` : `${names}: connected.`)
  }
  return (
    <Small
      name="Four cards to connect" keys={`${say} The button connects them for you.`}
      defaultNodes={phone ? tripTall : trip} defaultEdges={[line('pack', 'taxi')]} nodeTypes={pinTypes} nodesConnectable connectionRadius={34} hint={hint} connectionLineComponent={Hanging}
      isValidConnection={(c) => !loops(c)}
      onConnectEnd={(_, s) => setHint(s.isValid ? 'Connected. Now try to make a loop.' : s.toNode ? 'Refused: that would be a loop.' : base)}
      tools={<span className="flex gap-1"><Button size="sm" variant="card" onClick={next}>Connect two</Button><Button size="sm" variant="ghost" onClick={() => { flow.setEdges([line('pack', 'taxi')]); tried.current = ''; setHint(base) }}>Start again</Button></span>}
    />
  )
}
export const RopeDemo = () => <Stage><RopeFlow /></Stage>

/** Around: lines with no fixed place to start or end. */
const spokes = ['Passport', 'Socks', 'Camera', 'Book', 'Umbrella', 'Charger'], spokeHue = ['pd', 'wc', 'sf', 'ss', 'violet', 'person']
const ring = (turn = 0, rx = 230, ry = 125) => Object.fromEntries(spokes.map((s, i) => { const a = (i / spokes.length) * Math.PI * 2 + turn; return [s, { x: 240 + Math.cos(a) * rx, y: 130 + Math.sin(a) * ry }] }))
const wheel = [chip('hub', 'Suitcase', 'ai', 240, 130, { origin: [0.5, 0.5] }), ...spokes.map((s, i) => chip(s, s, spokeHue[i]!, ring()[s]!.x, ring()[s]!.y, { origin: [0.5, 0.5] }))]
/** On a phone the ring stands up, starting from the top. */
const tall = (turn = 0) => ring(turn + Math.PI / 2, 122, 140)
const wheelTall = wheel.map((n) => ({ ...n, position: tall()[n.id] ?? n.position }))
function AroundFlow() {
  const phone = useMedia(PHONE), flow = useReactFlow(), turn = useRef(0)
  return <Small name="A suitcase with six cards around it" defaultNodes={phone ? wheelTall : wheel} defaultEdges={spokes.map((s) => line(s, 'hub', { ariaLabel: `Line from ${s} to Suitcase` }))} hint="Drag the suitcase right round another card." tools={<Button size="sm" variant="ghost" onClick={() => glide(flow, { ...(phone ? tall : ring)((turn.current += Math.PI / 3)), hub: { x: 240, y: 130 } })}>Turn the wheel</Button>} />
}
export const AroundDemo = () => <Stage><AroundFlow /></Stage>

/** Groups: a card moves from one parent to another and never jumps. */
type Case = Node<{ name: string; hue: string; over?: boolean }, 'case'>
function CaseNode({ data }: NodeProps<Case>) {
  return <div className="case" data-over={data.over ? '' : undefined} style={{ '--hue': data.hue } as CSSProperties}><p>{data.name}</p></div>
}
const caseTypes = { ...nodeTypes, case: CaseNode }
const WIDE = 216, ROW = 58, TOP = 44
const bag = (id: string, name: string, hue: string, x: number, n: number): Case => ({ id, type: 'case', position: { x, y: 0 }, width: WIDE, height: TOP + Math.max(1, n) * ROW, data: { name, hue: `var(--${hue})` }, selectable: false, draggable: false, focusable: false, zIndex: 0 })
const inBag = (id: string, hue: string, parentId: string, i: number) => chip(id, id, hue, 18, TOP + i * ROW, { parentId, zIndex: 1 })
const packed: (Case | Chip)[] = [bag('hold', 'In the hold', 'wc', 0, 3), bag('hand', 'With me', 'person', 290, 1), inBag('Umbrella', 'violet', 'hold', 0), inBag('Passport', 'pd', 'hold', 1), inBag('Camera', 'sf', 'hold', 2), inBag('Book', 'ss', 'hand', 0)]
const packedTall = place(packed, { hand: [180, 0] }).map((n) => ({ ...n, ...(n.type === 'case' && { width: 164 }) }))
function GroupsFlow() {
  const phone = useMedia(PHONE), flow = useReactFlow<Case | Chip>(), [hint, setHint] = useState('The passport is in the wrong bag. Drag it over.')
  const under = (n: Node) => flow.getIntersectingNodes({ id: n.id }).find((x) => x.type === 'case')
  const mark = (id?: string) => flow.setNodes((ns) => ns.map((n) => (n.type === 'case' && !!n.data.over !== (n.id === id) ? { ...n, data: { ...n.data, over: n.id === id } } : n)))
  /** Each bag fits what is in it, and its things line up. */
  const settle = () => {
    const ns = flow.getNodes(), to: Record<string, { x: number; y: number }> = {}, many: Record<string, number> = {}
    for (const b of ['hold', 'hand']) {
      const mine = ns.filter((n) => n.parentId === b).toSorted((a, c) => a.position.y - c.position.y)
      many[b] = mine.length
      mine.forEach((n, i) => (to[n.id] = { x: 18, y: TOP + i * ROW }))
    }
    flow.setNodes((all) => all.map((n) => (n.type === 'case' ? { ...n, height: TOP + Math.max(1, many[n.id]!) * ROW } : n)))
    glide(flow as never, to)
  }
  const put = (id: string, to: string) => {
    if (to !== flow.getNode(id)?.parentId) {
      flow.changeParent(id, to)
      setHint(`${id}: now ${to === 'hand' ? 'with me' : 'in the hold'}.`)
    }
    setTimeout(settle, 30)
  }
  return (
    <Small
      name="Two bags with things in them" keys="Press the left or right arrow to put this card in the other bag."
      onKeyDownCapture={(e) => {
        const card = (e.target as Element).closest<HTMLElement>('.react-flow__node-chip')
        if (!card || !e.key.startsWith('Arrow')) return
        e.preventDefault()
        e.stopPropagation()
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') put(card.dataset.id!, e.key === 'ArrowLeft' ? 'hold' : 'hand')
      }}
      tools={<Button size="sm" variant="ghost" onClick={() => put('Passport', flow.getNode('Passport')?.parentId === 'hold' ? 'hand' : 'hold')}>Move the passport</Button>}
      defaultNodes={phone ? packedTall : packed} nodeTypes={caseTypes} hint={hint} onNodeDrag={(_, n) => mark(under(n)?.id)}
      onNodeDragStop={(_, n) => {
        const to = under(n)
        mark()
        put(n.id, to?.id ?? n.parentId!)
      }}
    />
  )
}
export const GroupsDemo = () => <Stage><GroupsFlow /></Stage>

/** Doubt: a delete that waits for an answer, and a line that heals. */
type Ask = { id: string; answer: (yes: boolean) => void }
const plan = [chip('Home', 'Home', 'person', 0, 60), chip('Passport', 'Passport', 'pd', 150, 60), chip('Gate', 'Gate', 'wc', 330, 60), chip('Plane', 'Plane', 'ai', 470, 60)]
/** The two ends can't be deleted, so there is always something to heal. */
const guard = (n: Chip) => ({ ...n, deletable: n.id === 'Passport' || n.id === 'Gate' })
const way = [line('Home', 'Passport'), line('Passport', 'Gate'), line('Gate', 'Plane')]
/** The question takes the keyboard with it, starting on the safe answer. */
const landOn = (el: HTMLButtonElement | null) => el?.focus({ preventScroll: true })
/** A healed line offers what used to be there. */
function Healed({ id, source, target, data }: EdgeProps) {
  const a = useInternalNode(source), b = useInternalNode(target), ra = a && rectOf(a), rb = b && rectOf(b), path = useRope(ra, rb)
  return (
    <>
      <path ref={path} className="strand" />
      {ra && rb && <EdgeToolbar edgeId={id} isVisible x={(ra.x + ra.w + rb.x) / 2} y={(ra.y + rb.y + ra.h / 2 + rb.h / 2) / 2}><div className="bubble nodrag nopan"><button ref={landOn} type="button" onClick={(e) => { (data!.back as () => void)(); focusOn(e.currentTarget.closest('.react-flow'), data!.gone as string) }}>Put it back</button></div></EdgeToolbar>}
    </>
  )
}
const healTypes = { ...edgeTypes, healed: Healed }
const planTall = place(plan, { Home: [0, 20], Passport: [150, 64], Gate: [44, 142], Plane: [170, 208] })
function DoubtFlow() {
  const phone = useMedia(PHONE), start = phone ? planTall : plan, flow = useReactFlow<Chip>(), [ask, setAsk] = useState<Ask | null>(null), [hint, setHint] = useState('Press a card, then Delete.')
  const reset = () => {
    flow.setNodes(start.map(guard))
    flow.setEdges(way)
    setHint('Back where it was.')
  }
  return (
    <Small
      name="A trip with four stops" keys="Press Enter to pick this card, then Delete. Passport and Gate can go."
      defaultNodes={start.map(guard)} defaultEdges={way} edgeTypes={healTypes} deleteKeyCode={['Delete', 'Backspace']} hint={hint}
      onBeforeDelete={async ({ nodes, edges }) => {
        const [n] = nodes
        if (!n || ask) return false
        flow.setEdges((es) => es.map((e) => ({ ...e, data: { ...e.data, doubt: edges.some((x) => x.id === e.id) } })))
        const yes = await new Promise<boolean>((answer) => setAsk({ id: n.id, answer }))
        setAsk(null)
        flow.setEdges((es) => es.map((e) => ({ ...e, data: { ...e.data, doubt: false } })))
        setHint(yes ? `${n.id} is gone, and the line closed behind it.` : `${n.id} stays.`)
        return yes
      }}
      onDelete={({ nodes, edges }) => {
        const gone = nodes[0]?.id, from = edges.find((e) => e.target === gone)?.source, to = edges.find((e) => e.source === gone)?.target
        if (from && to) flow.addEdges(line(from, to, { type: 'healed', data: { back: reset, gone } }))
      }}
    >
      {['Passport', 'Gate'].map((id) => (
        <NodeToolbar key={id} nodeId={id} isVisible={ask?.id === id || undefined} position={Position.Top} offset={14}>
          {ask?.id === id
            ? <div className="bubble" role="group" aria-label={`Delete ${id}? Two lines need it.`} onKeyDown={(e) => { if (e.key === 'Escape') { ask.answer(false); focusOn(e.currentTarget.closest('.react-flow'), id) } }}><p className="max-md:hidden">Two lines need it</p><button type="button" className="yes" onClick={() => ask.answer(true)}>Delete</button><button ref={landOn} type="button" onClick={(e) => { ask.answer(false); focusOn(e.currentTarget.closest('.react-flow'), id) }}>Keep</button></div>
            : <div className="bubble"><button type="button" onClick={() => void flow.deleteElements({ nodes: [{ id }] })}>Delete</button></div>}
        </NodeToolbar>
      ))}
    </Small>
  )
}
export const DoubtDemo = () => <Stage><DoubtFlow /></Stage>

/** Together: one toolbar for as many cards as are chosen. */
const mess = [chip('a', 'Passport', 'pd', 10, 40, { selected: true }), chip('b', 'Socks', 'wc', 205, 0, { selected: true }), chip('c', 'Camera', 'sf', 130, 124, { selected: true }), chip('d', 'Umbrella', 'violet', 360, 60), chip('e', 'Book', 'ss', 330, 170)]
function Together() {
  const flow = useReactFlow(), [ids, setIds] = useState<string[]>(['a', 'b', 'c'])
  useOnSelectionChange({ onChange: ({ nodes }) => setIds(nodes.map((n) => n.id)) })
  const arrange = (how: 'row' | 'column' | 'fan') => {
    const all = ids.map((id) => ({ id, ...rectOf(flow.getInternalNode(id)!) })).toSorted((a, b) => (how === 'column' ? a.y - b.y : a.x - b.x))
    const mx = all.reduce((s, n) => s + n.x + n.w / 2, 0) / all.length, my = all.reduce((s, n) => s + n.y, 0) / all.length, wide = all.reduce((s, n) => s + n.w + 14, -14)
    let x = mx - wide / 2
    glide(flow, Object.fromEntries(all.map((n, i) => {
      const k = i - (all.length - 1) / 2, at = how === 'row' ? { x, y: my } : how === 'column' ? { x: mx - n.w / 2, y: my + k * 58 } : { x: mx - n.w / 2 + k * 92, y: my + k * k * 26 - 20 + (k ? 0 : -14) }
      x += n.w + 14
      return [n.id, at]
    })))
  }
  return (
    <NodeToolbar nodeId={ids} isVisible={ids.length > 1} position={Position.Top} offset={16}>
      <div className="bubble"><p>{ids.length} cards</p><button type="button" onClick={() => arrange('row')}>Row</button><button type="button" onClick={() => arrange('column')}>Column</button><button type="button" onClick={() => arrange('fan')}>Fan</button></div>
    </NodeToolbar>
  )
}
const messTall = place(mess, { a: [0, 46], b: [186, 24], c: [100, 118], d: [0, 206], e: [190, 190] })
export const TogetherDemo = () => <Stage><Small name="Five cards, three of them chosen" keys="Press Enter to choose this card. Hold Control, or Command on a Mac, to choose more." defaultNodes={useMedia(PHONE) ? messTall : mess} selectionOnDrag selectionMode={SelectionMode.Partial} selectNodesOnDrag={false} fitViewOptions={{ padding: { top: '84px', x: '8%', bottom: '8%' }, maxZoom: 1.1 }} hint="Draw a box around some cards, then use their toolbar."><Together /></Small></Stage>

/** Flight: the same trip by two routes. */
const cities = [chip('auh', 'Abu Dhabi', 'person', 0, 0, { ariaLabel: undefined, origin: [0.5, 0.5] }), ...Array.from({ length: 26 }, (_, i) => chip(`s${i}`, 'Cloud', ['wc', 'violet', 'ai'][i % 3]!, 190 + i * 168, Math.sin(i * 1.7) * 230, { ariaLabel: undefined, origin: [0.5, 0.5] })), chip('kul', 'Kuala Lumpur', 'ss', 4800, 0, { ariaLabel: undefined, origin: [0.5, 0.5] })]
const Blip = ({ x, y, width, height, color }: MiniMapNodeProps) => <circle cx={x + width / 2} cy={y + height / 2} r={color === 'big' ? 130 : 46} fill={color === 'big' ? 'var(--ink)' : 'var(--ink-3)'} />
function FlightFlow() {
  const flow = useReactFlow(), [there, setThere] = useState(false), [hint, setHint] = useState('Same trip, same time. Watch the map.')
  const go = async (interpolate: 'smooth' | 'linear') => {
    const to = cities.at(there ? 0 : -1)!
    setThere(!there)
    setHint(interpolate === 'smooth' ? 'Up, across, and down again.' : 'Straight there, mostly a blur.')
    await flow.setCenter(to.position.x, to.position.y, { zoom: 1.6, duration: still() ? 0 : 2000, interpolate })
  }
  return (
    <Small name="A long trip, with a small map" defaultNodes={cities} defaultEdges={[]} nodesDraggable={false} nodesFocusable={false} elementsSelectable={false} fitView={false} maxZoom={2} onInit={(f) => void f.setCenter(0, 0, { zoom: 1.6 })} hint={hint}
      tools={<span className="flex gap-1"><Button size="sm" onClick={() => void go('smooth')}>Fly</Button><Button size="sm" variant="card" onClick={() => void go('linear')}>Slide</Button></span>}>
      <MiniMap nodeComponent={Blip} nodeColor={(n) => (/^s\d/.test(n.id) ? 'small' : 'big')} position="top-right" style={{ width: 210, height: 84 }} ariaLabel="Where the camera is" />
    </Small>
  )
}
export const FlightDemo = () => <Stage><FlightFlow /></Stage>
