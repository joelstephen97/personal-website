import { out, put, reachX, reachY } from './ease'
import { canPlace, learnToPlace, type Box, type Places } from './layout'
import { run, still } from './loop'
import { ripple } from './ripple'
import { share } from '../live/share'
import { wait } from '../wait'
import { makeRoom, type Push } from './room'
import { feel, jump, spring, step, tune, type Spring } from './spring'
import { corners, melt, sideOf, trace, type Port, type Pt, type Rect, type Side } from './wire'

/**
 * The canvas behind every section.
 *
 * React writes the cards. The stage decides where they are, and moves them straight on the page,
 * so a card can be dragged at full speed without React rendering anything.
 *
 * On a wide screen the cards are free: a plan places them and people can move them.
 * On a narrow one they sit in normal page flow, and the stage only draws the lines between them.
 */

export type Room = {
  /** Width and height in design units. One unit is 1/16 of the root font size. */
  W: number
  H: number
  /** A value that grows with the width of the page, from a small laptop to a large screen. */
  grow: (narrow: number, wide: number) => number
  box: (id: string) => Box
  boxes: (...ids: string[]) => Box[]
}
export type Plan = (room: Room) => Places

type Body = {
  id: string
  el: HTMLElement
  from?: string
  w: number
  h: number
  /** Where the page flow puts the card. Zero when the cards are free. */
  base: Pt
  /** Where the card belongs now. */
  home: Pt
  x: Spring
  y: Spring
  scale: Spring
  tilt: Spring
  fade: Spring
  shown: boolean
  held: 'pointer' | 'hand' | 'guest' | null
  /** When a card held by another visitor counts as let go, if nothing more is heard. */
  until?: number
  wait: number
}
type Wire = {
  id: string
  a: string
  b: string
  port: Port
  narrow: Port
  g: SVGGElement
  paths: SVGPathElement[]
  caps: SVGGElement[]
  side?: Side
  old?: { side: Side; t: number }
}
type Hand = {
  el: HTMLElement
  x: number
  y: number
  lean: Spring
  move?: { from: Pt; to: Pt; t: number; time: number; ex: (t: number) => number; ey: (t: number) => number; body?: Body; done: () => void }
}

/**
 * Measuring a card makes the browser lay out the whole page, and placing it makes that layout stale.
 * So canvases that need a layout at the same moment measure together first, and write together after.
 */
const waiting = new Map<Stage, (() => void) | undefined>()
function soon(stage: Stage, then?: () => void) {
  if (!waiting.size) queueMicrotask(() => {
    const all = [...waiting]
    waiting.clear()
    Stage.arrange(all.map(([s]) => s), 'jump')
    for (const [, done] of all) done?.()
  })
  waiting.set(stage, then ?? waiting.get(stage))
}

const WIDE = '(width >= 75rem)'
const GAP = 14
const land = feel(0.5, 0.26)
const glide = feel(0.5, 0.3)
const follow = feel(0.36, 0.18)
const snap = feel(0.3, 0.3)
/** The length of each stroke of a light as a share of its line, its width, and how strong it is. */
const TAIL = [[0.36, 0.11, 0.45], [0.2, 0.19, 0.75], [0.05, 0.3, 1]] as const
/** When the head of a light reaches the end of the line, as a share of the whole run. */
const LANDS = 0.48
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

export class Stage {
  free = false
  /** Design unit in pixels. */
  u = 1
  /** Settles once the cards have been measured and placed. */
  ready: Promise<void>

  #settleReady!: () => void
  #moved = false
  #root: HTMLElement | null = null
  #plan: Plan | null = null
  #bodies = new Map<string, Body>()
  #wires = new Map<string, Wire>()
  #hands = new Map<string, Hand>()
  #listeners = new Set<() => void>()
  #drag: { body: Body; grab: Pt; seen: { x: number; y: number; t: number }[] } | null = null
  #ways = new Map<string, Push>()
  #key = ''
  #top = 1
  #redraw = false
  #sizes: ResizeObserver | null = null
  #section = ''

  constructor() {
    this.ready = new Promise((r) => (this.#settleReady = r))
  }

  /* ---- What React tells the stage ---- */

  use(plan: Plan) {
    this.#plan = plan
  }

  card(id: string, el: HTMLElement, from?: string) {
    const b: Body = {
      id, el, from, w: 0, h: 0, base: { x: 0, y: 0 }, home: { x: 0, y: 0 },
      x: spring(0, land), y: spring(0, land), scale: spring(0.86, snap), tilt: spring(0, feel(0.4, 0.35)), fade: spring(0, feel(0.22, 0)),
      shown: false, held: null, wait: 0,
    }
    this.#bodies.set(id, b)
    this.#sizes ??= new ResizeObserver((seen) => this.#resized(seen))
    this.#sizes.observe(el)
    return () => {
      this.#bodies.delete(id)
      this.#sizes?.unobserve(el)
    }
  }

  wire(id: string, a: string, b: string, g: SVGGElement, port: Port, narrow: Port) {
    this.#wires.set(id, { id, a, b, port, narrow, g, paths: [...g.querySelectorAll('path')], caps: [...g.querySelectorAll('g')] })
    this.#wake(true)
    return () => void this.#wires.delete(id)
  }

  hand(id: string, el: HTMLElement) {
    this.#hands.set(id, { el, x: 0, y: 0, lean: spring(0, feel(0.4, 0.3)) })
    return () => void this.#hands.delete(id)
  }

  subscribe = (f: () => void) => {
    this.#listeners.add(f)
    return () => void this.#listeners.delete(f)
  }
  isMoved = () => this.#moved
  #setMoved(v: boolean) {
    if (this.#moved === v) return
    this.#moved = v
    for (const f of this.#listeners) f()
  }

  mount(root: HTMLElement) {
    this.#root = root
    this.#section = root.closest('section')?.id ?? ''
    const leave = share.join(this.#section, this)
    const wide = matchMedia(WIDE)
    const quit = new AbortController()
    const check = () => {
      const u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
      const tall = root.dataset.tall === undefined ? 0 : innerHeight
      const key = `${wide.matches}|${root.clientWidth}|${u}|${tall}`
      if (key === this.#key) return
      this.#key = key
      this.free = wide.matches
      this.u = u
      if (!this.free || canPlace()) soon(this)
      else void learnToPlace().then(() => !quit.signal.aborted && soon(this))
    }
    this.#key = ''
    check()
    this.#greet(root)
    const size = new ResizeObserver(check)
    size.observe(root)
    addEventListener('resize', check, { signal: quit.signal })
    // Sizes are only final once the typeface is in.
    if (document.fonts.status === 'loaded' && (!this.free || canPlace())) soon(this, this.#settleReady)
    else void Promise.all([document.fonts.ready, this.free && learnToPlace()]).then(() => {
      if (quit.signal.aborted) return
      soon(this, this.#settleReady)
    })
    this.#listen(root, quit.signal)
    return () => {
      quit.abort()
      size.disconnect()
      leave()
      this.#root = null
    }
  }

  /** On a narrow screen the cards could be read before this ran. The ones in view stay, and the ones further down may still make an entrance. */
  #greet(root: HTMLElement) {
    if (!this.free) {
      for (const b of this.#bodies.values()) {
        if (b.shown || b.el.dataset.later !== undefined || b.el.getBoundingClientRect().top > innerHeight) continue
        b.shown = true
        jump(b.scale, 1)
        jump(b.fade, 1)
        b.el.dataset.shown = ''
        b.el.style.opacity = '1'
      }
    }
    root.dataset.awake = ''
  }

  /* ---- Where things go ---- */

  /** Measures the cards and puts each one where the plan says. */
  layout(how: 'jump' | 'glide' = 'glide') {
    Stage.arrange([this], how)
  }
  static arrange(stages: Stage[], how: 'jump' | 'glide') {
    const all = stages.filter((s) => s.#root)
    // While measuring, cards that open bit by bit are fully open, so there is always space for all of it.
    for (const s of all) s.#root!.toggleAttribute('data-measure', true)
    const room = all.map((s) => {
      for (const b of s.#bodies.values()) {
        b.w = b.el.offsetWidth
        b.h = b.el.offsetHeight
      }
      return { w: s.#root!.clientWidth, h: s.#root!.clientHeight }
    })
    for (const s of all) {
      s.#root!.toggleAttribute('data-measure', false)
      if (!s.free) s.#root!.style.height = ''
    }
    all.forEach((s, i) => s.#put(s.#root!, how, room[i]!))
  }

  #put(root: HTMLElement, how: 'jump' | 'glide', size: { w: number; h: number }) {
    if (this.free) this.#place(root, how, size)
    else {
      for (const b of this.#bodies.values()) {
        b.base = { x: b.el.offsetLeft, y: b.el.offsetTop }
        b.home = { x: 0, y: 0 }
        jump(b.x, 0)
        jump(b.y, 0)
      }
    }
    this.#wake(true)
  }

  #place(root: HTMLElement, how: 'jump' | 'glide', size: { w: number; h: number }) {
    // The screen may have grown wide a moment ago. The cards are placed as soon as that is possible.
    if (!this.#plan || !canPlace()) return
    const { u } = this
    const W = size.w / u
    const box = (id: string): Box => {
      const b = this.#bodies.get(id)
      return { id, w: (b?.w ?? 0) / u, h: (b?.h ?? 0) / u }
    }
    const at = this.#plan({
      W, H: size.h / u, box,
      boxes: (...ids) => ids.map(box),
      grow: (a, b) => a + Math.min(1, Math.max(0, (W - 1244) / 188)) * (b - a),
    })
    let low = 0, k = 0
    for (const b of this.#bodies.values()) {
      const to = at[b.id]
      if (!to) continue
      b.base = { x: 0, y: 0 }
      b.home = { x: Math.round(to.x * u), y: Math.round(to.y * u) }
      low = Math.max(low, b.home.y + b.h)
      if (how === 'jump' || !b.shown || still()) {
        jump(b.x, b.home.x)
        jump(b.y, b.home.y)
      } else if (Math.hypot(b.home.x - b.x.x, b.home.y - b.y.x) > 1) {
        b.wait = k++ * 0.035
        this.#send(b, b.home, glide)
      }
    }
    if (root.dataset.tall === undefined) root.style.height = `${low / u / 16}rem`
    this.#setMoved(false)
  }

  #send(b: Body, to: Pt, how = land) {
    tune(b.x, how)
    tune(b.y, how)
    b.x.to = to.x
    b.y.to = to.y
  }

  #resized(seen: ResizeObserverEntry[]) {
    const changed = new Set(seen.map((s) => s.target))
    for (const b of this.#bodies.values()) {
      if (changed.has(b.el)) {
        b.w = b.el.offsetWidth
        b.h = b.el.offsetHeight
      }
      if (!this.free) b.base = { x: b.el.offsetLeft, y: b.el.offsetTop }
    }
    this.#wake(true)
  }

  /** The place a card belongs, for a cursor to aim at. */
  spot(id: string): Rect {
    const b = this.#bodies.get(id)
    return b ? { x: b.base.x + b.home.x, y: b.base.y + b.home.y, w: b.w, h: b.h } : { x: 0, y: 0, w: 0, h: 0 }
  }
  el = (id: string) => this.#bodies.get(id)?.el

  /* ---- Other visitors ---- */

  /** Places travel as a share of the canvas, so they fit every screen. */
  #tell(t: 'move' | 'drop', b: Body, at: Pt) {
    const root = this.#root
    if (root && share.common(b.id)) share.say({ t, s: this.#section, c: b.id, x: at.x / root.clientWidth, y: at.y / root.clientHeight })
  }

  /** Another visitor is moving a card. */
  carry(id: string, x: number, y: number, done: boolean) {
    const b = this.#bodies.get(id), root = this.#root
    // On a narrow screen cards are part of the page, so they stay where they are.
    if (!b?.shown || !root || !this.free || b.held === 'pointer' || b.held === 'hand') return
    const to = { x: x * root.clientWidth, y: y * root.clientHeight }
    if (done) {
      this.#settle(b, to)
      return this.ripple(id)
    }
    if (b.held !== 'guest') {
      b.held = 'guest'
      b.wait = 0
      b.scale.to = 1.035
      b.el.style.zIndex = String(++this.#top)
      b.el.dataset.up = ''
      this.#setMoved(true)
    }
    b.until = performance.now() + 4500
    this.#send(b, to, follow)
    b.tilt.to = still() ? 0 : Math.max(-6, Math.min(6, (to.x - b.x.x) / 14))
    this.#wake()
  }

  /** Lets go of a card whose visitor left. */
  release(id: string) {
    const b = this.#bodies.get(id)
    if (b?.held === 'guest') this.#settle(b, { x: b.x.x, y: b.y.x })
  }

  /** Puts every card back, for everyone. */
  tidy() {
    this.layout('glide')
    share.say({ t: 'tidy', s: this.#section })
  }

  /* ---- Showing things ---- */

  /** A card springs out of the one it comes from. */
  show(id: string, wave = false) {
    const b = this.#bodies.get(id)
    if (!b || b.shown) return
    const p = b.from ? this.#bodies.get(b.from) : undefined
    b.shown = true
    if (p) {
      const far = 130 * this.u
      const dx = p.base.x + p.home.x - b.base.x - b.home.x, dy = p.base.y + p.home.y - b.base.y - b.home.y
      b.x.x = b.home.x + Math.max(-far, Math.min(far, dx * 0.5))
      b.y.x = b.home.y + Math.max(-far, Math.min(far, dy * 0.7))
    }
    this.#send(b, b.home)
    b.scale.x = p ? 0.6 : 0.86
    b.scale.to = 1
    b.fade.to = 1
    b.el.dataset.shown = ''
    this.#wake()
    if (wave) this.ripple(id)
  }

  hide(...ids: string[]) {
    for (const id of ids) {
      const b = this.#bodies.get(id)
      if (!b) continue
      b.shown = false
      b.scale.to = 0.86
      b.fade.to = 0
      delete b.el.dataset.shown
    }
    this.#wake()
  }

  link(id: string, drawn = true) {
    this.#wires.get(id)?.g.toggleAttribute('data-drawn', drawn)
  }

  /** A light with a tail runs down the line, and the card it reaches gives a little. */
  spark(id: string) {
    const w = this.#wires.get(id)
    if (w && this.#comet(w, 900)) setTimeout(() => this.#nudge(w), 900 * LANDS)
  }

  /** A light runs down the line, and the card opens where it lands. So no card crosses another on its way. */
  async sprout(id: string) {
    const w = this.#wires.get(id), b = w && this.#bodies.get(w.b)
    if (!w || !b) return
    this.link(id)
    if (b.shown) return this.spark(id)
    if (this.#comet(w, 560)) await wait(560 * LANDS)
    if (b.shown || !this.#root) return
    const from = w.side ?? 'right', way = { right: [1, 0], left: [-1, 0], bottom: [0, 1], top: [0, -1] }[from]
    b.el.style.transformOrigin = { right: '0 50%', left: '100% 50%', bottom: '50% 0', top: '50% 100%' }[from]
    b.shown = true
    b.el.dataset.shown = ''
    b.scale.x = 0.62
    b.scale.to = 1
    b.fade.to = 1
    b.x.v = way[0]! * 260 * this.u
    b.y.v = way[1]! * 260 * this.u
    b.el.querySelector('.glow')?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 800, easing: 'ease-out' })
    this.#wake()
  }

  /** Three strokes with one head. Each is shorter and wider than the one before, and together they taper. */
  #comet(w: Wire, duration: number) {
    const path = w.paths[2]
    if (!path || still()) return false
    TAIL.forEach(([long, wide, opacity], i) => {
      const el = i ? (path.cloneNode() as SVGPathElement) : path
      if (i) {
        path.after(el)
        w.paths.push(el)
      }
      const dash = `${long} 3`, look = { strokeWidth: `${wide}rem`, strokeDasharray: dash, opacity }
      const run = el.animate([{ ...look, strokeDashoffset: long }, { ...look, strokeDashoffset: long - 1 - TAIL[0][0] }], { duration, easing: 'cubic-bezier(.45,0,.2,1)' })
      if (i) void run.finished.catch(() => {}).then(() => {
        el.remove()
        w.paths = w.paths.filter((p) => p !== el)
      })
    })
    return true
  }

  #nudge(w: Wire) {
    const a = this.#bodies.get(w.a), b = this.#bodies.get(w.b)
    if (!a || !b?.shown || b.held) return
    const dx = b.x.x + b.base.x - a.x.x - a.base.x, dy = b.y.x + b.base.y - a.y.x - a.base.y
    const k = (95 * this.u) / (Math.hypot(dx, dy) || 1)
    b.x.v += dx * k
    b.y.v += dy * k
    b.el.querySelector('.glow')?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' })
    this.#wake()
  }

  /** Sends a spark down every line that leaves this card. */
  sparkFrom(id: string) {
    for (const w of this.#wires.values()) if (w.a === id && w.g.hasAttribute('data-drawn')) this.spark(w.id)
  }

  ripple(id: string) {
    const el = this.el(id)
    if (el && !still()) ripple(el)
  }

  /* ---- Cursors that carry cards ---- */

  at(hand: string, p: Pt) {
    const h = this.#hands.get(hand)
    if (!h) return
    h.x = p.x
    h.y = p.y
    h.move = undefined
    this.#wake(true)
  }

  go(hand: string, to: Pt, time = 0.7): Promise<void> {
    return this.#travel(hand, to, time, reachX, reachY)
  }

  #travel(hand: string, to: Pt, time: number, ex: (t: number) => number, ey: (t: number) => number, body?: Body): Promise<void> {
    const h = this.#hands.get(hand)
    if (!h) return Promise.resolve()
    h.move?.done()
    return new Promise((done) => {
      h.move = { from: { x: h.x, y: h.y }, to, t: 0, time: still() ? 0.0001 : time, ex, ey, body, done }
      this.#wake()
    })
  }

  /** The cursor fetches a card, carries it to its place and lets go. */
  async bring(id: string, hand: string, press: (down: boolean) => void) {
    const b = this.#bodies.get(id)
    if (!b) return
    const { u } = this
    const spot = this.spot(id)
    const off = this.free ? { x: -64 * u, y: 104 * u } : { x: 0, y: 60 }
    const grip = { x: Math.min(150 * u, spot.w * 0.64), y: 34 * u }
    await this.go(hand, { x: spot.x + off.x + grip.x, y: spot.y + off.y + grip.y }, 0.15)
    b.shown = true
    b.held = 'hand'
    b.el.dataset.shown = ''
    b.el.dataset.up = ''
    jump(b.x, b.home.x + off.x)
    jump(b.y, b.home.y + off.y)
    b.scale.x = 0.9
    b.scale.to = 1.035
    b.fade.to = 1
    press(true)
    await this.#travel(hand, { x: spot.x + grip.x, y: spot.y + grip.y }, 0.29, put, put, b)
    b.held = null
    delete b.el.dataset.up
    jump(b.x, b.home.x)
    jump(b.y, b.home.y)
    b.scale.to = 1
    press(false)
    this.#wake()
    this.ripple(id)
  }

  /* ---- Every frame ---- */

  #wake(redraw = false) {
    if (redraw) this.#redraw = true
    if (this.#root) run(this.#tick)
  }

  #tick = (dt: number): boolean => {
    if (!this.#root) return false
    const quick = still()
    const dirty = new Set<string>()
    let busy = false

    for (const h of this.#hands.values()) if (this.#reach(h, dt, quick)) busy = true
    if (this.#drag) {
      this.#makeRoom(this.#drag.body)
      busy = true
    }
    for (const b of this.#bodies.values()) {
      if (b.held !== 'guest') continue
      if ((b.until ?? 0) < performance.now()) this.#settle(b, { x: b.x.x, y: b.y.x })
      else if (!this.#drag) this.#makeRoom(b)
    }

    for (const b of this.#bodies.values()) {
      if (b.wait > 0) {
        b.wait -= dt
        busy = true
        continue
      }
      if (quick) for (const s of [b.x, b.y, b.scale, b.fade, b.tilt]) jump(s, s.to)
      if (b.held) b.tilt.to *= 0.9
      const went = [step(b.x, dt, 0.05), step(b.y, dt, 0.05), step(b.scale, dt, 0.0005), step(b.tilt, dt, 0.005), step(b.fade, dt, 0.002)].includes(true)
      const moving = went || b.held !== null
      if (moving) busy = true
      if (this.#paint(b, moving)) dirty.add(b.id)
    }

    for (const w of this.#wires.values()) {
      if (w.old) {
        w.old.t += dt / 0.26
        if (w.old.t >= 1 || quick) w.old = undefined
        busy = true
      } else if (!this.#redraw && !dirty.has(w.a) && !dirty.has(w.b)) continue
      this.#draw(w)
    }
    this.#redraw = false
    return busy
  }

  /** Writes a card's position to the page. Returns true if it changed. */
  #paint(b: Body, moving: boolean) {
    const { style } = b.el
    // At rest a card sits on whole pixels with no transform left over, so its text stays sharp.
    const x = moving ? b.x.x.toFixed(2) : Math.round(b.x.x), y = moving ? b.y.x.toFixed(2) : Math.round(b.y.x)
    const turn = Math.abs(b.tilt.x) > 0.005 ? ` rotate(${b.tilt.x.toFixed(3)}deg)` : ''
    const size = Math.abs(b.scale.x - 1) > 0.0005 ? ` scale(${b.scale.x.toFixed(4)})` : ''
    const to = x || y || turn || size ? `translate(${x}px, ${y}px)${turn}${size}` : 'none'
    const fade = String(Math.min(1, Math.max(0, Math.round(b.fade.x * 1000) / 1000)))
    const hint = moving ? 'transform' : 'auto'
    const changed = b.el.dataset.at !== to
    if (changed) {
      b.el.dataset.at = to
      style.transform = to
    }
    if (style.opacity !== fade) style.opacity = fade
    if (style.willChange !== hint) style.willChange = hint
    return changed
  }

  #rect = (b: Body): Rect => ({ x: b.base.x + b.x.x, y: b.base.y + b.y.x, w: b.w, h: b.h })

  #draw(w: Wire) {
    const a = this.#bodies.get(w.a), b = this.#bodies.get(w.b)
    if (!a?.w || !b?.w) return
    const { u } = this
    const ra = this.#rect(a), rb = this.#rect(b)
    const port = this.free ? w.port : w.narrow
    const side = port === 'tree' ? 'bottom' : sideOf(ra, rb, w.side, u)
    // Changing sides melts the old route into the new one instead of jumping.
    if (w.side && side !== w.side && !w.old && port !== 'tree') w.old = { side: w.side, t: 0 }
    w.side = side
    let p = corners(ra, rb, side, port, u)
    if (w.old) p = melt(corners(ra, rb, w.old.side, port, u), p, out(w.old.t))
    const d = trace(p, (port === 'tree' ? 14 : 18) * u)
    for (const el of w.paths) el.setAttribute('d', d)
    const flat = side === 'bottom' || side === 'top'
    w.caps.forEach((c, i) => {
      const at = i ? p[3] : p[0]
      const turn = flat && (port !== 'tree' || i === 0) ? ' rotate(90)' : ''
      c.setAttribute('transform', `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})${turn} scale(${u})`)
    })
  }

  #reach(h: Hand, dt: number, quick: boolean) {
    const m = h.move
    const was = h.x
    if (m) {
      m.t = Math.min(1, m.t + dt / m.time)
      h.x = m.from.x + (m.to.x - m.from.x) * m.ex(m.t)
      h.y = m.from.y + (m.to.y - m.from.y) * m.ey(m.t)
      if (m.body) {
        jump(m.body.x, m.body.home.x + h.x - m.to.x)
        jump(m.body.y, m.body.home.y + h.y - m.to.y)
      }
      if (m.t === 1) {
        h.move = undefined
        m.done()
      }
    }
    h.lean.to = quick ? 0 : Math.max(-14, Math.min(14, (h.x - was) / Math.max(dt, 0.001) / 115))
    const leaning = step(h.lean, dt)
    h.el.style.transform = `translate(${h.x.toFixed(1)}px, ${h.y.toFixed(1)}px) rotate(${h.lean.x.toFixed(2)}deg)`
    return !!h.move || leaning
  }

  /* ---- Hands on ---- */

  #bounds = () => ({ l: 0, t: 0, r: this.#root?.clientWidth ?? 0, b: this.#root?.clientHeight ?? 0 })
  #others = (b: Body) => [...this.#bodies.values()].filter((o) => o.shown && o !== b)
  #way(b: Body, at: Pt, others: Body[]) {
    const item = (o: Body, p: Pt) => ({ id: o.id, x: p.x, y: p.y, w: o.w, h: o.h })
    return makeRoom(item(b, at), others.map((o) => item(o, o.home)), GAP * this.u, this.#bounds(), this.#ways)
  }

  /** While a card is held, the others step out of its way, and the ones it is tied to lean after it. */
  #makeRoom(held: Body) {
    const others = this.#others(held)
    const room = this.#way(held, { x: held.x.x, y: held.y.x }, others)
    const pull = { x: held.x.x - held.home.x, y: held.y.x - held.home.y }
    const far = Math.hypot(pull.x, pull.y) || 1
    const tug = Math.min(12 * this.u, far * 0.045) / far
    const tied = new Set<string>()
    for (const w of this.#wires.values()) {
      if (!w.g.hasAttribute('data-drawn')) continue
      if (w.a === held.id) tied.add(w.b)
      if (w.b === held.id) tied.add(w.a)
    }
    for (const o of others) {
      if (o.held) continue
      const lean = tied.has(o.id) ? { x: o.home.x + pull.x * tug, y: o.home.y + pull.y * tug } : o.home
      this.#send(o, room.get(o.id) ?? lean, follow)
    }
  }

  #lift(b: Body, at: Pt) {
    const r = b.el.getBoundingClientRect(), root = this.#root!.getBoundingClientRect()
    b.held = 'pointer'
    b.wait = 0
    b.scale.to = 1.035
    // The card hangs from the point where it was picked up.
    b.el.style.transformOrigin = `${at.x - r.left}px ${at.y - r.top}px`
    b.el.style.zIndex = String(++this.#top)
    b.el.dataset.up = ''
    this.#drag = { body: b, grab: { x: at.x - root.left - b.x.x, y: at.y - root.top - b.y.x }, seen: [] }
    // The section being worked in comes in front as a whole, so a card can cross into the next one.
    for (const s of document.querySelectorAll<HTMLElement>('main > section')) s.style.zIndex = s.contains(b.el) ? '5' : ''
    document.documentElement.dataset.dragging = ''
    this.#path(null)
    this.#setMoved(true)
    this.#wake()
  }

  #move(at: Pt, time: number) {
    const d = this.#drag
    if (!d) return
    const root = this.#root!.getBoundingClientRect()
    const x = at.x - root.left - d.grab.x, y = at.y - root.top - d.grab.y
    jump(d.body.x, x)
    jump(d.body.y, y)
    d.seen.push({ x, y, t: time })
    while (d.seen.length > 2 && time - d.seen[0]!.t > 80) d.seen.shift()
    this.#tell('move', d.body, { x, y })
    if (!still()) d.body.tilt.to = Math.max(-6, Math.min(6, this.#speed().x / 190))
  }

  #speed(): Pt {
    const a = this.#drag?.seen[0], b = this.#drag?.seen.at(-1)
    if (!a || !b || b.t - a.t < 8) return { x: 0, y: 0 }
    return { x: ((b.x - a.x) / (b.t - a.t)) * 1000, y: ((b.y - a.y) / (b.t - a.t)) * 1000 }
  }

  #drop(time: number) {
    const d = this.#drag
    if (!d) return
    const b = d.body
    // Held still before letting go means put down, not thrown.
    const v = time - (d.seen.at(-1)?.t ?? 0) > 60 ? { x: 0, y: 0 } : this.#speed()
    const far = Math.min(0.17, (300 * this.u) / (Math.hypot(v.x, v.y) || 1))
    this.#drag = null
    delete document.documentElement.dataset.dragging
    this.#settle(b, { x: b.x.x + v.x * far, y: b.y.x + v.y * far }, v)
    this.#tell('drop', b, b.home)
    this.ripple(b.id)
  }

  /** Puts a card down near `to`, and makes the room it needs for good. */
  #settle(b: Body, to: Pt, v: Pt = { x: 0, y: 0 }) {
    const side = this.#root!.getBoundingClientRect().left
    const floor = this.#bounds().b - b.h
    b.home = {
      x: Math.round(Math.max(8 - side, Math.min(document.documentElement.clientWidth - side - b.w - 8, to.x))),
      y: Math.round(Math.max(Math.min(b.y.x, 0), Math.min(Math.max(b.y.x, floor), to.y))),
    }
    b.held = null
    b.scale.to = 1
    b.tilt.to = 0
    delete b.el.dataset.up
    this.#send(b, b.home)
    b.x.v = v.x
    b.y.v = v.y
    const others = this.#others(b)
    const room = this.#way(b, b.home, others)
    for (const o of others) {
      const at = room.get(o.id)
      if (at) o.home = { x: Math.round(at.x), y: Math.round(at.y) }
      if (o.held) continue
      this.#send(o, o.home, follow)
    }
    this.#ways.clear()
    this.#setMoved(true)
    this.#wake()
  }

  /** Lights the whole path through a card: what led to it, and what came out of it. */
  #path(id: string | null) {
    const on = new Set<string>(), lit = new Set<string>()
    const walk = (at: string, from: 'a' | 'b', to: 'a' | 'b') => {
      for (const w of this.#wires.values()) {
        if (w[from] !== at || lit.has(w.id) || !w.g.hasAttribute('data-drawn')) continue
        lit.add(w.id)
        on.add(w[to])
        walk(w[to], from, to)
      }
    }
    if (id) {
      on.add(id)
      walk(id, 'a', 'b')
      walk(id, 'b', 'a')
    }
    const any = lit.size > 0
    for (const b of this.#bodies.values()) b.el.toggleAttribute('data-dim', any && !on.has(b.id))
    for (const w of this.#wires.values()) {
      w.g.toggleAttribute('data-lit', lit.has(w.id))
      w.g.toggleAttribute('data-dim', any && !lit.has(w.id))
    }
  }

  #find(t: EventTarget | null) {
    const el = t instanceof Element ? t.closest<HTMLElement>('[data-card]') : null
    return el ? this.#bodies.get(el.dataset.card!) : undefined
  }

  #listen(root: HTMLElement, signal: AbortSignal) {
    root.addEventListener('pointerdown', (e) => this.#press(e), { signal })
    root.addEventListener('keydown', (e) => this.#arrow(e), { signal })
    if (root.dataset.quiet !== undefined) return
    root.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'mouse' && this.free && !this.#drag) this.#path(this.#find(e.target)?.id ?? null)
    }, { signal })
    root.addEventListener('pointerleave', () => this.#path(null), { signal })
  }

  #press(e: PointerEvent) {
    const b = this.#find(e.target)
    if (!b?.shown || b.held === 'guest' || !this.free || e.button || (e.target as Element).closest('a:not([data-cover]), button, input, textarea')) return
    const start = { x: e.clientX, y: e.clientY }
    const touch = e.pointerType === 'touch'
    const quit = new AbortController()
    const { signal } = quit
    // A finger scrolls the page. Held still for a moment, it picks the card up instead.
    const hold = touch ? setTimeout(() => this.#lift(b, start), 260) : 0
    const stop = () => {
      clearTimeout(hold)
      quit.abort()
    }
    addEventListener('pointermove', (m) => {
      if (m.pointerId !== e.pointerId) return
      const at = { x: m.clientX, y: m.clientY }
      if (!this.#drag) {
        const far = Math.hypot(at.x - start.x, at.y - start.y)
        if (touch && far > 8) stop()
        if (touch || far < 4) return
        this.#lift(b, start)
      }
      this.#move(at, m.timeStamp)
    }, { signal })
    const end = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return
      stop()
      if (!this.#drag) return
      // The click that follows a drag belongs to the drag.
      const swallow = (c: Event) => {
        c.stopPropagation()
        c.preventDefault()
      }
      addEventListener('click', swallow, { capture: true, once: true })
      setTimeout(() => removeEventListener('click', swallow, { capture: true }), 0)
      this.#drop(m.timeStamp)
    }
    addEventListener('pointerup', end, { signal })
    addEventListener('pointercancel', end, { signal })
    addEventListener('touchmove', (t) => this.#drag && t.preventDefault(), { signal, passive: false })
  }

  /** Arrows walk from card to card. With Alt, they move the card. */
  #arrow(e: KeyboardEvent) {
    const b = this.#find(e.target)
    const dir = ARROWS[e.key]
    if (!b || e.target !== b.el || !dir || e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.altKey) {
      if (!this.free || b.held === 'guest') return
      e.preventDefault()
      b.el.style.zIndex = String(++this.#top)
      this.#settle(b, { x: b.home.x + dir[0] * 24 * this.u, y: b.home.y + dir[1] * 24 * this.u })
      this.#tell('drop', b, b.home)
      return
    }
    const next = this.#beside(b, dir)
    if (!next) return
    e.preventDefault()
    b.el.tabIndex = -1
    next.el.tabIndex = 0
    next.el.focus()
  }

  /** The nearest card in a direction, so arrow keys go the way they point. */
  #beside(b: Body, [dx, dy]: [number, number]) {
    const mid = (o: Body) => ({ x: o.base.x + o.x.x + o.w / 2, y: o.base.y + o.y.x + o.h / 2 })
    const c = mid(b)
    let best: Body | undefined, low = Infinity
    for (const o of this.#others(b)) {
      const p = mid(o), along = (p.x - c.x) * dx + (p.y - c.y) * dy
      if (along < 8) continue
      const cost = along + Math.abs((p.x - c.x) * dy + (p.y - c.y) * dx) * 2.2
      if (cost < low) [best, low] = [o, cost]
    }
    return best
  }
}
