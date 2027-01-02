import type { Edge, Node, ReactFlowInstance, ReactFlowStoreApi } from '@xyflow/react'
import { run, still } from '@/lib/canvas/loop'
import type { Rect } from '@/lib/canvas/wire'
import { centre, chapterAt, CARD, cuts, DOOR, DOT, DOTS, frame, LENGTH, linkId, links, stepIds, type Cut, type Frame, type StepId, stepNames } from './film'
import { clamp, ease, fly, lerp, springy, type Shot } from './move'
import { Rope } from './rope'

export type State = { playing: boolean; /** Someone has moved something, and the film is waiting. */ yours: boolean; chapter: number; steps: Record<StepId, 'idle' | 'running' | 'done'>; hand: 'away' | 'here' | 'press' }
type Strand = { rope: Rope; g: SVGGElement; line: SVGPathElement; tails: SVGPathElement[]; caps: SVGGElement[]; dots: SVGCircleElement[]; bag: SVGGElement }

export const ROOM = 'room'
export const dotId = (i: number) => (i === DOOR ? ROOM : `dot-${i}`)
const quiet = Object.fromEntries(stepIds.map((id) => [id, 'idle'])) as State['steps']
const first: State = { playing: false, yours: false, chapter: 0, steps: quiet, hand: 'away' }
/** How long things take to go back to where the film had them. */
const RETURN = 0.8

/** The lines are for the eye. Read aloud, they would be 125 pictures without a meaning. */
const unread = { ariaLabel: null, ariaRole: 'none', domAttributes: { 'aria-hidden': true } } as unknown as Partial<Edge>
/** The nodes at the first moment. React Flow owns them from here on, so each one can be dragged like any other. */
export function cast(cut: Cut): { nodes: Node[]; edges: Edge[] } {
  const dots = Array.from({ length: DOTS }, (_, i): Node => i === DOOR
    ? { id: ROOM, type: 'room', position: centre, width: cut.room.w, height: cut.room.h, origin: [0.5, 0.5], data: {}, zIndex: 1, focusable: false, selectable: false }
    : { id: dotId(i), type: 'dot', position: centre, width: DOT, height: DOT, origin: [0.5, 0.5], data: { i }, zIndex: 0, focusable: false, selectable: false })
  const steps = stepIds.map((id): Node => ({ id, type: 'step', parentId: ROOM, position: { x: cut.room.w / 2, y: cut.room.h / 2 }, width: CARD.w, height: CARD.h, origin: [0.5, 0.5], data: {}, zIndex: 3, focusable: false }))
  return {
    nodes: [...dots, ...steps],
    edges: [
      ...dots.slice(1).map((d, i): Edge => ({ id: `thread-${i}`, type: 'thread', source: dots[i]!.id, target: d.id, data: { i }, focusable: false, selectable: false, zIndex: 0, ...unread })),
      ...links.map(([a, b]): Edge => ({ id: linkId(a, b), type: 'rope', source: a, target: b, focusable: false, selectable: false, zIndex: 2, ...unread })),
    ],
  }
}

/** Plays the film on a React Flow canvas. It moves real nodes, and steps aside when somebody takes hold of one. */
export class Director {
  state = first
  t = 0
  cut: Cut
  #flow?: ReactFlowInstance
  #store?: ReactFlowStoreApi
  #root?: HTMLElement
  #size = { w: 0, h: 0 }
  #els = new Map<string, HTMLElement | SVGElement>()
  #strands = new Map<string, Strand>()
  #listeners = new Set<() => void>()
  #clocks = new Set<(t: number) => void>()
  #frame?: Frame
  /** How far things are from their place in the film, and how long they have been on their way back. */
  #off = new Map<string, { x: number; y: number }>()
  #view: Shot | null = null
  #back = RETURN
  #drawn = -1
  #writing = false
  #stale = true

  constructor(cut: Cut) {
    this.cut = cut
  }

  subscribe = (f: () => void) => {
    this.#listeners.add(f)
    return () => void this.#listeners.delete(f)
  }
  read = () => this.state
  /** Called with the time on every frame, for a clock that React never has to draw. */
  clock = (f: (t: number) => void) => {
    this.#clocks.add(f)
    f(this.t)
    return () => void this.#clocks.delete(f)
  }
  #set(next: Partial<State>) {
    this.state = { ...this.state, ...next }
    for (const f of this.#listeners) f()
  }

  /** A part of a card or a dot that the film draws itself. */
  part = (id: string) => (el: HTMLElement | SVGElement | null) => {
    if (!el) return
    this.#els.set(id, el)
    this.#stale = true
    return () => void this.#els.delete(id)
  }
  strand = (id: string) => (g: SVGGElement | null) => {
    if (!g) return
    const all = <T extends Element>(q: string) => [...g.querySelectorAll<T & SVGElement>(q)] as unknown as T[]
    this.#strands.set(id, { rope: new Rope(), g, line: all<SVGPathElement>('.line')[0]!, tails: all<SVGPathElement>('.tail'), caps: all<SVGGElement>('.cap'), dots: all<SVGCircleElement>('.cap > circle'), bag: all<SVGGElement>('.parcel')[0]! })
    this.#wake()
    return () => void this.#strands.delete(id)
  }

  mount(root: HTMLElement, flow: ReactFlowInstance, store: ReactFlowStoreApi) {
    this.#root = root
    this.#flow = flow
    this.#store = store
    const size = new ResizeObserver(([e]) => {
      this.#size = { w: e!.contentRect.width, h: e!.contentRect.height }
      this.#stale = true
      this.#wake()
    })
    size.observe(root)
    // A card somebody drags pulls its lines along.
    const quit = store.nodesStore.subscribe(() => !this.#writing && this.#wake()), unroll = store.viewportStore.subscribe(this.#paper)
    return () => {
      size.disconnect()
      quit()
      unroll()
      this.#root = undefined
    }
  }

  play() {
    if (this.t >= LENGTH) this.t = 0
    this.#return()
    this.#set({ playing: true, yours: false })
    this.#wake()
  }
  pause() {
    if (this.state.playing) this.#set({ playing: false })
  }
  seek(t: number) {
    const far = Math.abs(t - this.t) > 0.5
    this.#return()
    this.t = clamp(t, 0, LENGTH)
    if (far) for (const s of this.#strands.values()) s.rope.reset()
    this.#set({ yours: false })
    this.#wake()
  }
  /** Somebody took hold of the picture. The film waits where it is. */
  take() {
    if (!this.state.yours) this.#set({ playing: false, yours: true })
  }

  /** Remembers where everything was left, so it can glide back instead of jumping. */
  #return() {
    const { yours } = this.state, f = this.#frame
    if (!yours || !f || !this.#store || !this.#flow) return
    const look = this.#store.nodesStore.getState().nodeLookup
    for (const [id, p] of this.#places(f)) {
      const at = look.get(id)?.position
      if (at && Math.hypot(at.x - p.x, at.y - p.y) > 0.5) this.#off.set(id, { x: at.x - p.x, y: at.y - p.y })
    }
    const v = this.#flow.getViewport()
    this.#view = { x: (this.#size.w / 2 - v.x) / v.zoom, y: (this.#size.h / 2 - v.y) / v.zoom, w: this.#size.w / v.zoom }
    this.#back = still() ? RETURN : 0
  }

  #places(f: Frame): [string, { x: number; y: number }][] {
    const { w, h } = this.cut.room
    return [...f.dots.map((d, i): [string, { x: number; y: number }] => [dotId(i), { x: d.x, y: d.y }]), ...stepIds.map((id): [string, { x: number; y: number }] => [id, { x: w / 2 + f.steps[id].x, y: h / 2 + f.steps[id].y }])]
  }

  #wake() {
    if (this.#root) run(this.#tick)
  }

  #tick = (dt: number): boolean => {
    if (!this.#root || !this.#size.w) return false
    const { playing, yours } = this.state
    if (playing) {
      this.t += dt
      if (this.t >= LENGTH) this.t -= LENGTH
    }
    if (this.#back < RETURN) this.#back = Math.min(RETURN, this.#back + dt)
    const going = this.#back < RETURN
    if (!yours && (playing || going || this.#off.size || this.#stale || this.t !== this.#drawn)) this.#draw(going)
    else if (this.#stale && this.#frame) this.#paint(this.#frame)
    this.#stale = false
    const swinging = this.#pull(dt)
    return playing || going || swinging
  }

  #draw(going: boolean) {
    const f = (this.#frame = frame(this.t, this.cut, this.#size.h / this.#size.w))
    this.#drawn = this.t
    if (!going) this.#off.clear()
    const k = 1 - springy(this.#back, 0.5, 0.12)
    const places = new Map(this.#places(f)), open = f.open > 0.9
    const { optionsStore, nodesStore } = this.#store!
    let any = false
    const nodes = nodesStore.getState().nodes.map((n) => {
      const p = places.get(n.id)
      if (!p) return n
      const off = this.#off.get(n.id), x = p.x + (off ? off.x * k : 0), y = p.y + (off ? off.y * k : 0), focusable = n.type === 'step' ? open : n.focusable
      if (Math.abs(n.position.x - x) < 0.01 && Math.abs(n.position.y - y) < 0.01 && n.focusable === focusable) return n
      any = true
      // A name belongs to something that can be reached. Before that, it would be a label on nothing.
      return { ...n, position: { x, y }, focusable, ariaLabel: n.type === 'step' && open ? stepNames[n.id as StepId] : undefined }
    })
    this.#writing = true
    if (any) optionsStore.getState().setNodes(nodes)
    this.#writing = false
    this.#look(going && this.#view ? fly(this.#view, f.shot, ease(this.#back / RETURN)) : f.shot)
    if (!going) this.#view = null
    this.#paint(f)
    for (const c of this.#clocks) c(this.t)
    const chapter = chapterAt(this.t), hand = !f.hand ? 'away' : f.hand.press ? 'press' : 'here'
    const steps = stepIds.some((id) => f.steps[id].state !== this.state.steps[id]) ? (Object.fromEntries(stepIds.map((id) => [id, f.steps[id].state])) as State['steps']) : this.state.steps
    if (chapter !== this.state.chapter || steps !== this.state.steps || hand !== this.state.hand) this.#set({ chapter, steps, hand })
  }

  #look(s: Shot) {
    const { w, h } = this.#size, zoom = w / s.w
    void this.#flow!.setViewport({ x: w / 2 - s.x * zoom, y: h / 2 - s.y * zoom, zoom })
  }

  /** Dotted paper that never runs out: as the camera gets closer, finer dots fade in between the others. It is what makes a zoom feel like a move. */
  #paper = () => {
    const { x, y, zoom } = this.#flow!.getViewport(), fine = 22 * 2 ** (Math.log2(zoom) - Math.floor(Math.log2(zoom)))
    ;[fine, fine * 2].forEach((gap, i) => {
      const s = this.#els.get(`paper-${i}`)?.style
      if (!s) return
      s.backgroundSize = `${gap}px ${gap}px`
      s.backgroundPosition = `${x - gap / 2}px ${y - gap / 2}px`
      if (!i) s.opacity = (fine / 22 - 1).toFixed(2)
    })
  }

  /** Everything about a frame that isn't a position. It goes straight to the page. */
  #paint(f: Frame) {
    const css = (id: string, name: string, v: string) => {
      const s = this.#els.get(id)?.style
      if (s && s.getPropertyValue(name) !== v) s.setProperty(name, v)
    }
    f.dots.forEach((d, i) => {
      if (i === DOOR) return
      css(`dot-${i}`, 'scale', d.s.toFixed(3))
      css(`dot-${i}`, '--glow', `${Math.round(d.glow * 60)}%`)
    })
    f.dots.forEach((d, i) => {
      // The two lines that end at the room go before it opens, or they would stick out of it.
      const shut = i === DOOR || i === DOOR - 1 ? clamp(1 - f.open * 5) : 1
      if (i < DOTS - 1) css(`thread-${i}`, 'opacity', (Math.min(d.line, f.dots[i + 1]!.line) * shut).toFixed(2))
    })
    const d = f.dots[DOOR]!, { w, h } = this.cut.room, o = f.open
    css(ROOM, 'width', `${lerp(DOT, w, o).toFixed(1)}px`)
    css(ROOM, 'height', `${lerp(DOT, h, o).toFixed(1)}px`)
    css(ROOM, 'border-radius', `${lerp(DOT / 2, 44, o).toFixed(1)}px`)
    css(ROOM, 'scale', lerp(d.s, 1, o).toFixed(3))
    css(ROOM, '--open', `${(o * 100).toFixed(1)}%`)
    css(ROOM, '--glow', `${Math.round(d.glow * 60)}%`)
    for (const id of stepIds) {
      const s = f.steps[id]
      css(id, 'scale', s.s.toFixed(3))
      css(id, 'rotate', `${s.turn.toFixed(2)}deg`)
      css(id, 'opacity', (s.o * clamp(o * 3 - 2)).toFixed(2))
      css(id, 'visibility', s.o && o > 0.67 ? 'visible' : 'hidden')
    }
    if (f.hand) css('hand', 'translate', `${(centre.x + f.hand.x).toFixed(1)}px ${(centre.y + f.hand.y).toFixed(1)}px`)
    for (const [a, b] of links) {
      const s = this.#strands.get(linkId(a, b)), l = f.lines[linkId(a, b)]!
      if (!s) continue
      const show = l.drawn && o > 0.67 ? clamp(o * 3 - 2) : 0
      s.g.style.opacity = show.toFixed(2)
      s.line.style.strokeDashoffset = (1 - l.drawn).toFixed(3)
      s.tails.forEach((p, i) => {
        const long = 0.3 / (i + 1), at = l.spark ?? -1
        p.style.opacity = at < 0 || at >= 1 ? '0' : '1'
        p.style.strokeDasharray = `${Math.min(long, at).toFixed(3)} 3`
        p.style.strokeDashoffset = (-Math.max(0, at - long)).toFixed(3)
      })
      s.dots[0]!.style.scale = show ? '1' : '0'
      s.dots[1]!.style.scale = show && (l.drawn === 1 || l.loose) ? '1' : '0'
    }
  }

  #rect(id: string): Rect | null {
    const n = this.#store!.nodesStore.getState().nodeLookup.get(id), s = this.#frame?.steps[id as StepId]?.s ?? 1
    if (!n) return null
    const w = n.measured.width ?? CARD.w, h = n.measured.height ?? CARD.h, { x, y } = n.internals.positionAbsolute
    return { x: x + (w * (1 - s)) / 2, y: y + (h * (1 - s)) / 2, w: w * s, h: h * s }
  }

  /** The lines follow the cards, a little late. */
  #pull(dt: number): boolean {
    let busy = false
    for (const [id, s] of this.#strands) {
      const [a, b] = id.split('>') as [string, string], from = this.#rect(a), to = this.#rect(b), l = this.#frame?.lines[id]
      if (!from || !to || !l?.drawn) {
        s.rope.reset()
        continue
      }
      const loose = l.loose && !this.state.yours ? { x: centre.x + l.loose.x, y: centre.y + l.loose.y } : null
      if (s.rope.move(from, to, dt, loose, loose ? l.sag : 0)) busy = true
      for (const p of [s.line, ...s.tails]) p.setAttribute('d', s.rope.d)
      ;[s.rope.from, s.rope.to].forEach((p, i) => s.caps[i]!.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`))
      const ride = l.bag === null || this.state.yours ? null : s.rope.at(l.bag)
      s.bag.style.opacity = ride ? '1' : '0'
      if (ride) s.bag.setAttribute('transform', `translate(${ride.x.toFixed(1)} ${ride.y.toFixed(1)})`)
    }
    return busy
  }
}

export const cutFor = (w: number, h: number) => (h > w ? cuts.tall : cuts.wide)
