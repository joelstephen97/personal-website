import { run, still } from '@/lib/canvas/loop'
import { corner, GROUP, groupName, groupOf, H, ROOM, stepName, themeOf, W, type Flow } from './flow'
import { Grid } from './grid'
import { History } from './history'

export type Pt = { x: number; y: number }
export type Tricks = { cull: boolean; detail: boolean; together: boolean; background: boolean }
export type Stats = { drawn: number; draw: number; gap: number; slow: number }
export type Run = { fps: number; draw: number; slow: number; tricks: Tricks; n: number }
export type Person = { name: string; hue: string; x: number; y: number; to: Pt; on: boolean }
type View = { x: number; y: number; k: number }

const HUES = ['--person', '--ai', '--wc', '--ss', '--pd', '--sf', '--violet', '--rose'] as const
/** Below the first, a step is a small bar. Below the second, a box without words. */
const BAR = 0.16, BOX = 0.42
const NEAR = 2.2
/** How far a step can travel from its place and still be shown to others, in both directions. */
export const REACH = 4000
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const middle = (l: number[]) => (l.length ? l.toSorted((a, b) => a - b)[l.length >> 1]! : 0)

/** A canvas that draws thousands of steps. React only hears about what a person would call a change. */
export class Board {
  flow: Flow
  tricks: Tricks = { cull: true, detail: true, together: true, background: true }
  selected = new Set<number>()
  names = new Map<number, string>()
  people = new Map<number, Person>()
  history = new History()
  /** Someone chose, moved, added or took something back. */
  onChange = () => {}
  onStats: (s: Stats) => void = () => {}
  /** The pointer, in the canvas's own measure. Null when it leaves. */
  onPoint: (p: Pt | null) => void = () => {}
  onMove: (ids: number[], done: boolean) => void = () => {}

  #grid!: Grid
  #touch: number[][] = []
  #ctx: CanvasRenderingContext2D
  #map: CanvasRenderingContext2D
  #ground: HTMLCanvasElement | null = null
  #view: View = { x: 0, y: 0, k: 0.1 }
  #w = 1
  #h = 1
  #dpr = 1
  #c: Record<string, string> = {}
  #font = 'sans-serif'
  #seen!: Uint32Array
  #mark!: Uint32Array
  #turn = 0
  #dirty = false
  #running = false
  #tween: ((now: number) => boolean) | null = null
  #glide: ((now: number) => boolean) | null = null
  #box: { from: Pt; to: Pt } | null = null
  #draws: number[] = []
  #gaps: number[] = []
  #last = 0
  #told = 0
  #drawn = 0
  #watch: { draws: number[]; gaps: number[] } | null = null
  #quit = new AbortController()

  constructor(readonly el: HTMLCanvasElement, readonly map: HTMLCanvasElement, flow: Flow) {
    this.#ctx = el.getContext('2d', { alpha: false })!
    this.#map = map.getContext('2d')!
    this.flow = flow
    this.#take(flow)
    this.colours()
    const size = new ResizeObserver(() => this.#size())
    size.observe(el)
    this.#quit.signal.addEventListener('abort', () => size.disconnect())
    this.#size()
    this.#listen()
  }
  stop() {
    this.#quit.abort()
    this.#tween = this.#glide = null
  }

  /* ---- What is on it ---- */

  #take(flow: Flow) {
    this.flow = flow
    const room = flow.x.length
    this.#grid = new Grid(room)
    for (let i = 0; i < flow.n; i++) this.#grid.put(i, flow.x[i]!, flow.y[i]!)
    this.#seen = new Uint32Array(room)
    this.#mark = new Uint32Array(flow.lines.length / 2)
    this.#touch = Array.from({ length: room }, () => [])
    for (let k = 0; k < flow.m; k++) this.#tie(k)
    this.#ground = null
  }
  #tie(k: number) {
    this.#touch[this.flow.lines[k * 2]!]!.push(k)
    this.#touch[this.flow.lines[k * 2 + 1]!]!.push(k)
  }
  /** Another number of steps. */
  load(flow: Flow) {
    this.selected.clear()
    this.names.clear()
    this.history.clear()
    this.#tween = null
    this.#take(flow)
    this.fit(0)
    this.onChange()
  }
  name = (i: number) => this.names.get(i) ?? (i < this.flow.base ? stepName(i) : 'New step')
  place = (i: number) => (i < this.flow.base ? groupName(groupOf(i)) : 'Added here')
  next = (i: number) => this.#touch[i]!.flatMap((k) => (this.flow.lines[k * 2] === i ? [this.flow.lines[k * 2 + 1]!] : []))
  before = (i: number) => this.#touch[i]!.flatMap((k) => (this.flow.lines[k * 2 + 1] === i ? [this.flow.lines[k * 2]!] : []))

  #put(i: number, x: number, y: number) {
    this.flow.x[i] = x
    this.flow.y[i] = y
    this.#grid.put(i, x, y)
  }

  rename(i: number, to: string) {
    const from = this.names.get(i)
    if (this.name(i) === to) return
    const set = (v?: string) => {
      if (v === undefined) this.names.delete(i)
      else this.names.set(i, v)
      this.wake()
    }
    set(to)
    this.history.add({ undo: () => set(from), redo: () => set(to) })
    this.onChange()
  }

  /** Moves steps, and remembers how to put them back. */
  #shift(ids: number[], dx: number, dy: number) {
    const go = (s: number) => {
      for (const i of ids) this.#put(i, this.flow.x[i]! + dx * s, this.flow.y[i]! + dy * s)
      this.onMove(ids, true)
      this.wake()
    }
    this.history.add({ undo: () => go(-1), redo: () => go(1) })
    this.onMove(ids, true)
    this.onChange()
  }
  nudge(dx: number, dy: number) {
    const ids = [...this.selected]
    if (!ids.length) return
    for (const i of ids) this.#put(i, this.flow.x[i]! + dx, this.flow.y[i]! + dy)
    this.#shift(ids, dx, dy)
    this.wake()
  }

  /** Adds steps that follow on from one another. Taking them back removes them again. */
  add(from: number, steps: { name: string; x: number; y: number }[]) {
    const f = this.flow, first = f.n, line = f.m
    if (first + steps.length > f.x.length) return null
    const there = () => {
      steps.forEach((s, k) => {
        const i = first + k
        f.hx[i] = s.x
        f.hy[i] = s.y
        f.lines[(line + k) * 2] = k ? i - 1 : from
        f.lines[(line + k) * 2 + 1] = i
        this.#tie(line + k)
        this.names.set(i, s.name)
        this.#put(i, s.x, s.y)
      })
      f.n += steps.length
      f.m += steps.length
      this.wake()
    }
    const gone = () => {
      steps.forEach((_, k) => {
        const i = first + k
        for (const e of [k ? i - 1 : from, i]) this.#touch[e] = this.#touch[e]!.filter((l) => l !== line + k)
        this.#grid.drop(i)
        this.names.delete(i)
        this.selected.delete(i)
      })
      f.n -= steps.length
      f.m -= steps.length
      this.wake()
    }
    there()
    this.history.add({ undo: gone, redo: there })
    this.onChange()
    return first
  }
  /** A row of free places to the right of a step, as near as there is. */
  free(i: number, count: number): Pt[] {
    const { x, y } = this.flow, out = new Uint32Array(this.flow.x.length)
    for (let r = 1; r < 60; r++) {
      const row = y[i]! + (r % 2 ? 1 : -1) * Math.ceil(r / 2) * 28
      const at = Array.from({ length: count }, (_, k) => ({ x: x[i]! + (k + 1) * (W + 44), y: row }))
      const taken = at.some((p) => {
        const n = this.#grid.find(p.x - W - 20, p.y - H - 12, p.x + W + 20, p.y + H + 12, out)
        for (let k = 0; k < n; k++) if (Math.abs(x[out[k]!]! - p.x) < W + 16 && Math.abs(y[out[k]!]! - p.y) < H + 8) return true
        return false
      })
      if (!taken) return at
    }
    return Array.from({ length: count }, (_, k) => ({ x: x[i]! + (k + 1) * (W + 44), y: y[i]! + 28 * 31 }))
  }

  /** Throws the steps around, so there is something to tidy. */
  shuffle() {
    const { n, x, y } = this.flow
    this.#travel((i) => ({ x: x[i]! + (Math.random() - 0.5) * 1500, y: y[i]! + (Math.random() - 0.5) * 900 }), n)
  }
  tidy() {
    const { n, hx, hy } = this.flow
    this.#travel((i) => ({ x: hx[i]!, y: hy[i]! }), n)
  }
  #travel(to: (i: number) => Pt, n: number) {
    const f = this.flow, ax = f.x.slice(0, n), ay = f.y.slice(0, n), bx = new Float32Array(n), by = new Float32Array(n)
    for (let i = 0; i < n; i++) ({ x: bx[i], y: by[i] } = to(i) as { x: number; y: number })
    const go = (px: Float32Array, py: Float32Array) => {
      const sx = f.x.slice(0, n), sy = f.y.slice(0, n), start = performance.now(), time = still() ? 1 : 900
      this.#tween = (now) => {
        const t = clamp((now - start) / time, 0, 1), e = ease(t)
        for (let i = 0; i < n; i++) {
          f.x[i] = sx[i]! + (px[i]! - sx[i]!) * e
          f.y[i] = sy[i]! + (py[i]! - sy[i]!) * e
        }
        if (t < 1) return true
        for (let i = 0; i < n; i++) this.#grid.put(i, f.x[i]!, f.y[i]!)
        return false
      }
      this.wake()
    }
    go(bx, by)
    this.history.add({ undo: () => go(ax, ay), redo: () => go(bx, by) })
    this.onChange()
  }

  /* ---- Other visitors ---- */

  /** Where a step is, counted from its own place, so it means the same with any number of steps. */
  offset = (i: number): Pt => ({ x: (this.flow.x[i]! - this.flow.hx[i]!) / REACH, y: (this.flow.y[i]! - this.flow.hy[i]!) / REACH })
  carry(i: number, x: number, y: number) {
    if (i >= this.flow.base || this.#tween || (this.selected.has(i) && this.#holding)) return
    this.#put(i, this.flow.hx[i]! + x * REACH, this.flow.hy[i]! + y * REACH)
    this.wake()
  }
  #holding = false
  nearest(p: Pt) {
    let best = -1, far = 700
    const n = this.#grid.find(p.x - 700, p.y - 700, p.x + 700, p.y + 700, this.#seen)
    for (let k = 0; k < n; k++) {
      const i = this.#seen[k]!, d = Math.hypot(this.flow.x[i]! - p.x, this.flow.y[i]! - p.y)
      if (i < this.flow.base && d < far) [best, far] = [i, d]
    }
    return best
  }

  /* ---- Looking around ---- */

  get zoom() {
    return this.#view.k
  }
  at = (p: Pt): Pt => ({ x: p.x / this.#view.k + this.#view.x, y: p.y / this.#view.k + this.#view.y })
  middle = () => this.at({ x: this.#w / 2, y: this.#h / 2 })
  #bounds() {
    const { base, across } = this.flow, groups = base / GROUP
    return { w: Math.min(groups, across) * ROOM.w, h: Math.ceil(groups / across) * ROOM.h }
  }
  #whole(): View {
    // The buttons lie over the top, so that strip stays free.
    const b = this.#bounds(), top = this.#w < 560 ? 118 : 72, k = Math.min((this.#w - 24) / b.w, (this.#h - top - 12) / b.h)
    return { k, x: b.w / 2 - this.#w / 2 / k, y: b.h / 2 - (this.#h + top - 12) / 2 / k }
  }
  #least = () => this.#whole().k * 0.6
  fit(time = 700) {
    this.#fly(this.#whole(), time)
  }
  /** Starts close, then pulls back until all of it is in view. */
  open() {
    const a = corner(Math.floor(this.flow.base / GROUP / 2 + this.flow.across / 2), this.flow.across)
    this.#view = this.#over({ x: a.x + ROOM.w / 2, y: a.y + ROOM.h / 2 }, 0.7)
    this.wake()
    this.#fly(this.#whole(), 2400, 700)
  }
  #over = (p: Pt, k: number): View => ({ k, x: p.x - this.#w / 2 / k, y: p.y - this.#h / 2 / k })
  show(i: number, time = 600) {
    this.#fly(this.#over({ x: this.flow.x[i]!, y: this.flow.y[i]! }, Math.max(0.8, this.#view.k)), time)
  }
  by(dx: number, dy: number) {
    this.#glide = null
    this.#view.x -= dx / this.#view.k
    this.#view.y -= dy / this.#view.k
    this.#keep()
    this.wake()
  }
  /** Zooms around a point, so whatever is under it stays there. */
  scale(by: number, p: Pt = { x: this.#w / 2, y: this.#h / 2 }) {
    this.#glide = null
    const v = this.#view, at = this.at(p)
    v.k = clamp(v.k * by, this.#least(), NEAR)
    v.x = at.x - p.x / v.k
    v.y = at.y - p.y / v.k
    this.#keep()
    this.wake()
  }
  step(by: number) {
    const k = clamp(this.#view.k * by, this.#least(), NEAR)
    this.#fly(this.#over(this.middle(), k), 260)
  }
  /** Never so far away that there's nothing left to see. */
  #keep() {
    const v = this.#view, b = this.#bounds(), w = this.#w / v.k, h = this.#h / v.k
    v.x = clamp(v.x, -w * 0.7, b.w - w * 0.3)
    v.y = clamp(v.y, -h * 0.7, b.h - h * 0.3)
  }
  #fly(to: View, time: number, wait = 0) {
    if (!time || still()) {
      this.#glide = null
      this.#view = { ...to }
      return this.wake()
    }
    const a = { ...this.#view }, from = performance.now() + wait
    const ca = { x: a.x + this.#w / 2 / a.k, y: a.y + this.#h / 2 / a.k }, cb = { x: to.x + this.#w / 2 / to.k, y: to.y + this.#h / 2 / to.k }
    this.#glide = (now) => {
      const t = ease(clamp((now - from) / time, 0, 1)), k = a.k * (to.k / a.k) ** t
      // The middle moves with the zoom, so both arrive together and nothing swings past.
      const s = Math.abs(to.k - a.k) < 1e-6 ? t : (1 / k - 1 / a.k) / (1 / to.k - 1 / a.k)
      this.#view = this.#over({ x: ca.x + (cb.x - ca.x) * s, y: ca.y + (cb.y - ca.y) * s }, k)
      return t < 1
    }
    this.wake()
  }

  /** Flies the same route every time, and measures every frame on the way. */
  async measure(): Promise<Run> {
    const far = this.#whole(), b = this.#bounds(), start = { ...this.#view }
    const stops: [View, number][] = [[this.#over({ x: b.w * 0.3, y: b.h * 0.3 }, 0.6), 1100], [this.#over({ x: b.w * 0.7, y: b.h * 0.6 }, 0.6), 1500], [far, 1100]]
    this.#glide = null
    this.#view = { ...far }
    const kept = { draws: [] as number[], gaps: [] as number[] }
    this.#watch = kept
    await new Promise<void>((done) => {
      let k = 0, from = performance.now(), a = far
      this.#glide = (now) => {
        const [to, time] = stops[k]!, t = clamp((now - from) / time, 0, 1), e = ease(t)
        const z = a.k * (to.k / a.k) ** e, s = Math.abs(to.k - a.k) < 1e-6 ? e : (1 / z - 1 / a.k) / (1 / to.k - 1 / a.k)
        const mid = (v: View) => ({ x: v.x + this.#w / 2 / v.k, y: v.y + this.#h / 2 / v.k }), p = mid(a), q = mid(to)
        this.#view = this.#over({ x: p.x + (q.x - p.x) * s, y: p.y + (q.y - p.y) * s }, z)
        if (t < 1) return true
        a = to
        from = now
        if (++k < stops.length) return true
        done()
        return false
      }
      this.#quit.signal.addEventListener('abort', () => done(), { once: true })
      this.wake()
    })
    this.#watch = null
    this.#view = start
    this.wake()
    const gaps = kept.gaps.slice(1), sum = gaps.reduce((x, y) => x + y, 0)
    return { fps: sum ? Math.round((gaps.length * 1000) / sum) : 0, draw: middle(kept.draws), slow: Math.max(0, ...gaps), tricks: { ...this.tricks }, n: this.flow.base }
  }

  /* ---- Drawing ---- */

  colours() {
    const s = getComputedStyle(this.el)
    for (const v of [...HUES, '--bg', '--node', '--ink', '--ink-2', '--ink-3', '--edge', '--line-2', '--plate', '--on']) this.#c[v] = s.getPropertyValue(v).trim()
    this.#font = s.fontFamily
    this.#ground = null
    this.wake()
  }
  #size() {
    const was = this.#w
    const at = was > 1 ? this.middle() : null
    this.#w = this.el.clientWidth
    this.#h = this.el.clientHeight
    this.#dpr = Math.min(2, devicePixelRatio)
    this.el.width = Math.round(this.#w * this.#dpr)
    this.el.height = Math.round(this.#h * this.#dpr)
    this.map.width = Math.round(this.map.clientWidth * this.#dpr)
    this.map.height = Math.round(this.map.clientHeight * this.#dpr)
    this.#ground = null
    this.#view = at ? this.#over(at, Math.max(this.#view.k, this.#least())) : this.#whole()
    // Changing the size wipes the canvas, so it is painted again before anyone can see that.
    this.#paint()
  }

  /** Draws on the next frame, and goes on only while something moves. */
  wake() {
    this.#dirty = true
    if (this.#running || this.#quit.signal.aborted) return
    this.#running = true
    this.#last = 0
    run((_, now) => {
      if (this.#quit.signal.aborted) return false
      if (this.#last) this.#keepTime(this.#gaps, now - this.#last, 'gaps')
      this.#last = now
      if (this.#tween && !this.#tween(now)) this.#tween = null
      if (this.#glide && !this.#glide(now)) this.#glide = null
      const follow = this.#follow()
      const more = Boolean(this.#tween || this.#glide || follow)
      if (this.#dirty || more) {
        this.#dirty = false
        const from = performance.now()
        this.#paint()
        this.#keepTime(this.#draws, performance.now() - from, 'draws')
      }
      if (now - this.#told > 250 || !(more || this.#dirty)) this.#tell(now)
      this.#running = more || this.#dirty
      return this.#running
    })
  }
  #keepTime(list: number[], ms: number, which: 'draws' | 'gaps') {
    list.push(ms)
    if (list.length > 60) list.shift()
    this.#watch?.[which].push(ms)
  }
  #tell(now: number) {
    this.#told = now
    this.onStats({ drawn: this.#drawn, draw: middle(this.#draws), gap: middle(this.#gaps), slow: Math.max(0, ...this.#draws) })
  }
  #follow() {
    let busy = false
    for (const p of this.people.values()) {
      const dx = p.to.x - p.x, dy = p.to.y - p.y
      if (!p.on || Math.abs(dx) + Math.abs(dy) < 0.5 / this.#view.k) continue
      p.x += dx * 0.2
      p.y += dy * 0.2
      busy = true
    }
    return busy
  }

  #paint() {
    const g = this.#ctx, { x, y, k } = this.#view, { flow: f, tricks } = this, c = this.#c, s = k * this.#dpr
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillStyle = c['--bg']!
    g.fillRect(0, 0, this.el.width, this.el.height)
    g.setTransform(s, 0, 0, s, -x * s, -y * s)
    const x1 = x + this.#w / k, y1 = y + this.#h / k
    const list = this.#seen
    let n = 0
    // A step is drawn around its middle, and a line may reach in from a step just outside.
    if (tricks.cull) {
      const mx = W + 60, my = H + 60
      if (this.#tween) {
        for (let i = 0; i < f.n; i++) if (f.x[i]! > x - mx && f.x[i]! < x1 + mx && f.y[i]! > y - my && f.y[i]! < y1 + my) list[n++] = i
      } else {
        const all = this.#grid.find(x - mx, y - my, x1 + mx, y1 + my, list)
        for (let j = 0; j < all; j++) {
          const i = list[j]!
          if (f.x[i]! > x - mx && f.x[i]! < x1 + mx && f.y[i]! > y - my && f.y[i]! < y1 + my) list[n++] = i
        }
      }
    } else for (; n < f.n; n++) list[n] = n
    this.#drawn = n
    const level = !tricks.detail || k >= BOX ? 2 : k >= BAR ? 1 : 0

    this.#rooms(g, x, y, x1, y1, k)
    if (level) this.#lines(g, list, n, k, level)
    if (level) this.#boxes(g, list, n, k, level)
    else this.#bars(g, list, n)
    for (const f of this.#late) f()
    this.#late = []
    this.#chosen(g, k)
    if (this.#box) {
      const { from: a, to: b } = this.#box
      g.fillStyle = c['--ai']!
      g.globalAlpha = 0.12
      g.fillRect(a.x, a.y, b.x - a.x, b.y - a.y)
      g.globalAlpha = 1
      g.strokeStyle = c['--ai']!
      g.lineWidth = 1.5 / k
      g.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y)
    }
    for (const p of this.people.values()) if (p.on) this.#cursor(g, p, k)
    this.#overview(x, y, x1, y1)
  }

  #hue = (i: number) => (i < this.flow.base ? themeOf(groupOf(i)) % HUES.length : 1)

  /** The ground each group stands on, and its name. The name keeps its size on screen, so it can be read from far away. */
  #rooms(g: CanvasRenderingContext2D, x: number, y: number, x1: number, y1: number, k: number) {
    const groups = this.flow.base / GROUP, big = clamp(15 / k, 26, 190)
    g.textBaseline = 'alphabetic'
    g.font = `640 ${big}px ${this.#font}`
    for (let i = 0; i < groups; i++) {
      const a = corner(i, this.flow.across)
      if (a.x > x1 || a.x + ROOM.w < x || a.y > y1 || a.y + ROOM.h < y) continue
      g.fillStyle = this.#c[HUES[themeOf(i) % HUES.length]!]!
      g.globalAlpha = 0.07
      g.beginPath()
      g.roundRect(a.x, a.y + 10, ROOM.w - 36, ROOM.h - 36, 28)
      g.fill()
      g.globalAlpha = 1
      if (ROOM.w * k < 92) continue
      g.fillStyle = this.#c[k < BAR ? '--ink' : '--ink-2']!
      const name = groupName(i)
      if (k < BAR) {
        // Far away the name lies over the steps, so it comes last and gets an outline.
        this.#late.push(() => {
          g.font = `640 ${big}px ${this.#font}`
          g.textAlign = 'center'
          g.textBaseline = 'alphabetic'
          g.lineJoin = 'round'
          g.lineWidth = 4 / k
          g.strokeStyle = this.#c['--bg']!
          g.fillStyle = this.#c['--ink']!
          g.strokeText(name, a.x + ROOM.w / 2 - 18, a.y + ROOM.h / 2 + big * 0.3, ROOM.w - 80)
          g.fillText(name, a.x + ROOM.w / 2 - 18, a.y + ROOM.h / 2 + big * 0.3, ROOM.w - 80)
          g.textAlign = 'left'
        })
      } else g.fillText(name, a.x + 24, a.y + 22 + big, ROOM.w - 80)
    }
  }
  #late: (() => void)[] = []

  #bars(g: CanvasRenderingContext2D, list: Uint32Array, n: number) {
    const { x, y } = this.flow
    g.globalAlpha = 0.85
    if (this.tricks.together) {
      for (let h = 0; h < HUES.length; h++) {
        g.beginPath()
        for (let j = 0; j < n; j++) {
          const i = list[j]!
          if (this.#hue(i) === h) g.rect(x[i]! - W / 2, y[i]! - H / 2, W, H)
        }
        g.fillStyle = this.#c[HUES[h]!]!
        g.fill()
      }
    } else for (let j = 0; j < n; j++) {
      const i = list[j]!
      g.beginPath()
      g.rect(x[i]! - W / 2, y[i]! - H / 2, W, H)
      g.fillStyle = this.#c[HUES[this.#hue(i)]!]!
      g.fill()
    }
    g.globalAlpha = 1
  }

  #lines(g: CanvasRenderingContext2D, list: Uint32Array, n: number, k: number, level: number) {
    const { x, y, lines } = this.flow, turn = ++this.#turn, one = !this.tricks.together
    g.strokeStyle = this.#c['--edge']!
    g.lineWidth = level === 2 ? 1.75 : 1 / k
    g.beginPath()
    for (let j = 0; j < n; j++) for (const e of this.#touch[list[j]!]!) {
      if (this.#mark[e] === turn) continue
      this.#mark[e] = turn
      const a = lines[e * 2]!, b = lines[e * 2 + 1]!, ax = x[a]! + W / 2, bx = x[b]! - W / 2, bend = Math.max(24, Math.abs(bx - ax) * 0.5)
      if (one) g.beginPath()
      g.moveTo(ax, y[a]!)
      g.bezierCurveTo(ax + bend, y[a]!, bx - bend, y[b]!, bx, y[b]!)
      if (one) g.stroke()
    }
    if (!one) g.stroke()
  }

  #boxes(g: CanvasRenderingContext2D, list: Uint32Array, n: number, k: number, level: number) {
    const { x, y } = this.flow, c = this.#c, one = !this.tricks.together
    const box = (i: number) => g.roundRect(x[i]! - W / 2, y[i]! - H / 2, W, H, 11)
    const chip = (i: number) => g.roundRect(x[i]! - W / 2 + 8, y[i]! - 8, 16, 16, 5)
    const paint = (part: (i: number) => void, how: () => void, only?: number) => {
      if (one) {
        for (let j = 0; j < n; j++) {
          if (only !== undefined && this.#hue(list[j]!) !== only) continue
          g.beginPath()
          part(list[j]!)
          how()
        }
        return
      }
      g.beginPath()
      for (let j = 0; j < n; j++) if (only === undefined || this.#hue(list[j]!) === only) part(list[j]!)
      how()
    }
    g.lineWidth = Math.max(1, 1 / k)
    g.strokeStyle = c['--line-2']!
    g.fillStyle = c['--node']!
    paint(box, () => { g.fill(); g.stroke() })
    for (let h = 0; h < HUES.length; h++) paint(chip, () => { g.fillStyle = c[HUES[h]!]!; g.fill() }, h)
    if (level === 2) {
      g.fillStyle = c['--ink']!
      g.font = `560 13px ${this.#font}`
      g.textBaseline = 'middle'
      for (let j = 0; j < n; j++) g.fillText(this.name(list[j]!), x[list[j]!]! - W / 2 + 32, y[list[j]!]! + 1, W - 42)
    } else {
      g.fillStyle = c['--ink-3']!
      g.globalAlpha = 0.5
      paint((i) => g.rect(x[i]! - W / 2 + 32, y[i]! - 3, W - 64, 6), () => g.fill())
      g.globalAlpha = 1
    }
  }

  #chosen(g: CanvasRenderingContext2D, k: number) {
    if (!this.selected.size) return
    const { x, y } = this.flow, gap = 3 / k
    g.strokeStyle = this.#c['--ai']!
    g.lineWidth = 2.5 / k
    g.beginPath()
    for (const i of this.selected) g.roundRect(x[i]! - W / 2 - gap, y[i]! - H / 2 - gap, W + gap * 2, H + gap * 2, 11 + gap)
    g.stroke()
  }

  #cursor(g: CanvasRenderingContext2D, p: Person, k: number) {
    g.save()
    g.translate(p.x, p.y)
    g.scale(1 / k, 1 / k)
    g.beginPath()
    g.moveTo(0, 0); g.lineTo(16, 7); g.lineTo(9, 9.5); g.lineTo(6.5, 17)
    g.closePath()
    g.fillStyle = p.hue
    g.strokeStyle = this.#c['--node']!
    g.lineWidth = 2.5
    g.lineJoin = 'round'
    g.stroke()
    g.fill()
    g.font = `600 12.5px ${this.#font}`
    const w = g.measureText(p.name).width + 18
    g.beginPath()
    g.roundRect(13, 17, w, 23, 11.5)
    g.fill()
    g.fillStyle = this.#c['--node']!
    g.textBaseline = 'middle'
    g.fillText(p.name, 22, 29)
    g.restore()
  }

  /** All the groups, small, with a frame around what is on screen. The groups are drawn once and kept. */
  #overview(x: number, y: number, x1: number, y1: number) {
    const g = this.#map, { width: w, height: h } = this.map, b = this.#bounds()
    if (!w || !h) return
    const s = Math.min(w / b.w, h / b.h), ox = (w - b.w * s) / 2, oy = (h - b.h * s) / 2
    if (!this.#ground) {
      this.#ground = document.createElement('canvas')
      this.#ground.width = w
      this.#ground.height = h
      const q = this.#ground.getContext('2d')!
      for (let i = 0; i < this.flow.base / GROUP; i++) {
        const a = corner(i, this.flow.across)
        q.fillStyle = this.#c[HUES[themeOf(i) % HUES.length]!]!
        q.globalAlpha = 0.6
        q.fillRect(ox + a.x * s, oy + a.y * s, Math.max(1, ROOM.w * s - this.#dpr), Math.max(1, ROOM.h * s - this.#dpr))
      }
    }
    g.clearRect(0, 0, w, h)
    g.drawImage(this.#ground, 0, 0)
    g.strokeStyle = this.#c['--ink']!
    g.lineWidth = 1.75 * this.#dpr
    const left = clamp(ox + x * s, 1, w - 4), top = clamp(oy + y * s, 1, h - 4)
    g.strokeRect(left, top, Math.max(3, Math.min(w - 1, ox + x1 * s) - left), Math.max(3, Math.min(h - 1, oy + y1 * s) - top))
  }

  /* ---- Hands ---- */

  hit(p: Pt) {
    const n = this.#grid.find(p.x - W, p.y - H, p.x + W, p.y + H, this.#seen)
    let found = -1
    for (let k = 0; k < n; k++) {
      const i = this.#seen[k]!
      if (Math.abs(this.flow.x[i]! - p.x) <= W / 2 && Math.abs(this.flow.y[i]! - p.y) <= H / 2 && i > found) found = i
    }
    return found
  }
  choose(ids: number[], more = false) {
    if (!more) this.selected.clear()
    for (const i of ids) this.selected.add(i)
    this.onChange()
    this.wake()
  }

  #listen() {
    const { signal } = this.#quit, el = this.el
    const where = (e: MouseEvent): Pt => {
      const r = el.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const fingers = new Map<number, Pt>()
    let doing: { kind: 'look' } | { kind: 'carry'; ids: number[]; from: Pt; start: Pt[]; moved: boolean; pick: number; more: boolean } | { kind: 'area' } | null = null
    let last: Pt = { x: 0, y: 0 }, went = 0

    el.addEventListener('pointerdown', (e) => {
      if (e.button > 1) return
      el.setPointerCapture(e.pointerId)
      const p = where(e), at = this.at(p)
      fingers.set(e.pointerId, p)
      this.#glide = null
      last = p
      went = 0
      if (fingers.size > 1) {
        if (doing?.kind === 'carry') this.#drop(doing)
        doing = null
        return
      }
      // From far away a step is too small to aim at, so dragging always moves the view.
      const i = e.button || this.#view.k < BAR ? -1 : this.hit(at)
      if (i >= 0) {
        const ids = this.selected.has(i) ? [...this.selected] : [i]
        doing = { kind: 'carry', ids, from: at, start: ids.map((id) => ({ x: this.flow.x[id]!, y: this.flow.y[id]! })), moved: false, pick: i, more: e.shiftKey }
        this.#holding = true
      } else if (e.shiftKey && !e.button) {
        doing = { kind: 'area' }
        this.#box = { from: at, to: at }
      } else doing = { kind: 'look' }
    }, { signal })

    el.addEventListener('pointermove', (e) => {
      const p = where(e), at = this.at(p)
      if (fingers.size === 2 && fingers.has(e.pointerId)) {
        const [a, b] = [...fingers.values()] as [Pt, Pt], was = Math.hypot(a.x - b.x, a.y - b.y), mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        fingers.set(e.pointerId, p)
        const [c, d] = [...fingers.values()] as [Pt, Pt], now = { x: (c.x + d.x) / 2, y: (c.y + d.y) / 2 }
        this.by(now.x - mid.x, now.y - mid.y)
        if (was > 8) this.scale(Math.hypot(c.x - d.x, c.y - d.y) / was, now)
        return
      }
      this.onPoint(at)
      if (!doing || !fingers.has(e.pointerId)) {
        el.style.cursor = this.#view.k >= BAR && this.hit(at) >= 0 ? 'pointer' : 'grab'
        return
      }
      fingers.set(e.pointerId, p)
      went += Math.hypot(p.x - last.x, p.y - last.y)
      if (doing.kind === 'look') {
        el.style.cursor = 'grabbing'
        this.by(p.x - last.x, p.y - last.y)
      } else if (doing.kind === 'area') {
        this.#box!.to = at
        this.wake()
      } else if (went > 4 || doing.moved) {
        const { from, start, ids } = doing
        if (!doing.moved && !this.selected.has(doing.pick)) this.choose([doing.pick])
        doing.moved = true
        ids.forEach((id, k) => this.#put(id, start[k]!.x + at.x - from.x, start[k]!.y + at.y - from.y))
        this.onMove(ids, false)
        this.wake()
      }
      last = p
    }, { signal })

    const up = (e: PointerEvent) => {
      if (!fingers.delete(e.pointerId)) return
      // With one finger lifted, the other goes on moving the view.
      if (fingers.size) {
        last = [...fingers.values()][0]!
        doing = { kind: 'look' }
        return
      }
      // The browser took the finger over to scroll the page, so it was never a tap.
      const tap = e.type !== 'pointercancel'
      const was = doing
      doing = null
      this.#holding = false
      if (was?.kind === 'carry') {
        if (was.moved) this.#drop(was)
        else if (!tap) return
        else if (was.more && this.selected.has(was.pick)) {
          this.selected.delete(was.pick)
          this.onChange()
          this.wake()
        } else this.choose([was.pick], was.more)
      } else if (was?.kind === 'area' && this.#box) {
        const { from: a, to: b } = this.#box, ids: number[] = []
        const [x0, x1, y0, y1] = [Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.y, b.y), Math.max(a.y, b.y)]
        const n = this.#grid.find(x0, y0, x1, y1, this.#seen)
        for (let k = 0; k < n; k++) {
          const i = this.#seen[k]!
          if (this.flow.x[i]! >= x0 && this.flow.x[i]! <= x1 && this.flow.y[i]! >= y0 && this.flow.y[i]! <= y1) ids.push(i)
        }
        this.#box = null
        this.choose(ids, true)
      } else if (was?.kind === 'look' && tap && went < 5) {
        // A click far away goes closer. A click on nothing lets go of what was chosen.
        if (this.#view.k < BAR) this.#fly(this.#over(this.at(where(e)), 0.6), 700)
        else if (this.selected.size) this.choose([])
      }
      el.style.cursor = 'grab'
    }
    el.addEventListener('pointerup', up, { signal })
    el.addEventListener('pointercancel', up, { signal })
    el.addEventListener('pointerleave', () => this.onPoint(null), { signal })

    el.addEventListener('wheel', (e) => {
      // The page keeps the wheel until someone has taken hold of the canvas. Pinching a trackpad always zooms.
      if (!e.ctrlKey && !e.metaKey && document.activeElement !== el) return
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 16 : 1
      this.scale(Math.exp(-clamp(e.deltaY * unit, -120, 120) * (e.ctrlKey && Math.abs(e.deltaY) < 50 ? 0.01 : 0.0022)), where(e))
    }, { signal, passive: false })

    const look = (e: PointerEvent) => {
      const r = this.map.getBoundingClientRect(), b = this.#bounds(), s = Math.min(r.width / b.w, r.height / b.h)
      this.#glide = null
      this.#view = this.#over({ x: (e.clientX - r.left - (r.width - b.w * s) / 2) / s, y: (e.clientY - r.top - (r.height - b.h * s) / 2) / s }, Math.max(this.#view.k, 0.3))
      this.#keep()
      this.wake()
    }
    this.map.addEventListener('pointerdown', (e) => {
      this.map.setPointerCapture(e.pointerId)
      look(e)
    }, { signal })
    this.map.addEventListener('pointermove', (e) => {
      if (e.buttons) look(e)
    }, { signal })
  }
  #drop({ ids, start }: { ids: number[]; start: Pt[] }) {
    this.#holding = false
    this.#shift(ids, this.flow.x[ids[0]!]! - start[0]!.x, this.flow.y[ids[0]!]! - start[0]!.y)
  }
}
