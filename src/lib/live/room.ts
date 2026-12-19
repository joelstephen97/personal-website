import { useSyncExternalStore } from 'react'
import { check, cleanName, type Why } from './name'
import { pace, SECTIONS, type Guest, type Hear, type Say, type Section, type Spot } from './protocol'
import { share } from './share'

/**
 * The line to everyone else on the page. If it's missing, full or down, nothing changes for the visitor:
 * the page works the same, on their own.
 */
const url = process.env.NEXT_PUBLIC_LIVE_URL
export const live = Boolean(url)
const NAME = 'name'

/** `guests` are the people in the same group. `all` counts everyone on the page. */
type State = { on: boolean; me: number; name?: string; guests: readonly Guest[]; all: number }
const alone: State = { on: false, me: 0, guests: [], all: 1 }
let state = alone
const listeners = new Set<() => void>()
const set = (next: Partial<State>) => {
  state = { ...state, ...next }
  for (const f of listeners) f()
}
const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}
export const crowd = () => state.all
export const useRoom = () => useSyncExternalStore(subscribe, () => state, () => alone)

/** What happens too often for React, the cursors listen to directly. */
type Event = { id: number; kind: 'at' | 'tap' | 'away' }
const watchers = new Set<(e: Event) => void>()
export const watch = (f: (e: Event) => void) => {
  watchers.add(f)
  return () => void watchers.delete(f)
}
const emit = (e: Event) => watchers.forEach((f) => f(e))
/** The latest place of each guest. Not in React's state, because it changes many times a second. */
export const places = new Map<number, Spot>()

let ws: WebSocket | null = null
let tries = 0
let retry = 0
let last: Spot | null = null
let dragging = false
let hold = 0
/** The sections other people can see. */
let eyes: readonly Section[] = []
let seen: Section[] = []
let told: Section | null = null
const held = new Map<number, { s: Section; c: string }>()

const send = (m: Say) => {
  if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m))
}

let queued: Say | null = null
let timer = 0
let sent = 0
/** Movement is thinned out, and only sent when someone can see it, or when it starts somewhere new. */
function stream(m: Say & { s: Section }) {
  if (!state.guests.length || (!eyes.includes(m.s) && told === m.s)) return
  told = m.s
  queued = m
  if (timer) return
  timer = window.setTimeout(() => {
    timer = 0
    sent = performance.now()
    if (queued) send(queued)
    queued = null
  }, Math.max(0, (m.t === 'move' ? Math.min(150, pace(state.all)) : pace(state.all)) - (performance.now() - sent)))
}
function drop() {
  clearTimeout(timer)
  timer = 0
  queued = null
}

/** The card or section under a point. */
function spot(x: number, y: number): Spot | null {
  const el = document.elementFromPoint(x, y)
  const section = el?.closest('main > section')
  const s = SECTIONS.find((id) => id === section?.id)
  if (!el || !section || !s) return null
  const card = el.closest<HTMLElement>('[data-card]')
  const c = card?.dataset.card
  const known = card && c && share.common(c)
  const r = (known ? card : section).getBoundingClientRect()
  const part = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 1e4) / 1e4
  return { s, ...(known && { c }), x: part((x - r.left) / r.width), y: part((y - r.top) / r.height) }
}

export function point(x: number, y: number, tap = false) {
  // While a card is being dragged, its own messages say where everything is.
  if (!ws || (dragging && !tap)) return
  const at = spot(x, y)
  if (!at) return
  last = at
  if (tap) {
    if (state.guests.length) send({ t: 'tap', ...at })
  } else stream({ t: 'at', ...at })
}
/** Where the pointer is on the big canvas, which knows its own steps. Null when it leaves. */
export function aim(at: Spot | null) {
  if (!ws || dragging) return
  if (!at) return away()
  last = at
  stream({ t: 'at', ...at })
}
export const who = (id: number) => state.guests.find((g) => g.id === id)
export function away() {
  last = null
  told = null
  drop()
  if (state.guests.length) send({ t: 'away' })
}

/** The visitor moved a card. */
function moved(m: Say) {
  dragging = m.t === 'move'
  clearInterval(hold)
  if (dragging) {
    // A card held still is still held, so keep saying so.
    const on = m as Say & { t: 'move' }
    hold = window.setInterval(() => stream(on), 1500)
    return stream(on)
  }
  drop()
  // The big canvas is remembered for whoever comes next, so it counts when nobody is here yet.
  if (state.guests.length || ('s' in m && m.s === 'board')) send(m)
}

let answer: ((why: 'rude' | 'soon' | null) => void) | null = null
function save(name: string | undefined) {
  try {
    if (name) localStorage.setItem(NAME, name)
    else localStorage.removeItem(NAME)
  } catch {
    // Private windows may refuse. The name still holds for this visit.
  }
  set({ name })
}

/** Asks for a name. Nothing changes until the server agrees, so a visitor never sees a name that others don't. */
export async function rename(raw: string): Promise<Why | 'rude' | 'soon' | 'lost' | null> {
  const r = check(raw)
  if ('why' in r) return r.why
  if (ws?.readyState !== WebSocket.OPEN) return 'lost'
  const said = new Promise<'rude' | 'soon' | 'lost' | null>((done) => {
    const late = setTimeout(() => done('lost'), 4000)
    answer = (why) => {
      clearTimeout(late)
      done(why)
    }
  })
  send({ t: 'name', name: r.name })
  return said.finally(() => (answer = null))
}

const guest = (id: number, change: Partial<Guest>) => set({ guests: state.guests.map((g) => (g.id === id ? { ...g, ...change } : g)) })
function place(id: number, at: Spot) {
  places.set(id, at)
  // React only needs to know when someone changes section.
  if (state.guests.find((g) => g.id === id)?.at?.s !== at.s) guest(id, { at })
}

function hear(m: Hear) {
  if (m.t === 'hello') {
    for (const g of m.here) if (g.at) places.set(g.id, g.at)
    told = null
    eyes = []
    set({ on: true, me: m.you, guests: m.here, all: m.all })
    send({ t: 'see', s: seen })
    if (state.name) send({ t: 'name', name: state.name })
    if (last) send({ t: 'at', ...last })
    return
  }
  switch (m.t) {
    case 'all':
      return set({ all: m.n })
    case 'eyes': {
      const fresh = last && m.s.includes(last.s) && !eyes.includes(last.s)
      eyes = m.s
      if (fresh && last) stream({ t: 'at', ...last })
      return
    }
    case 'moved':
      for (const [c, x, y] of m.all) {
        share.kept.set(c, [x, y])
        share.stage('board')?.carry(c, x, y, true)
      }
      return
    case 'yes':
      save(m.name)
      return answer?.(null)
    case 'no':
      // A name saved on an earlier visit can be refused too. Then nobody sees it, the visitor included.
      if (!answer && m.why === 'rude') save(undefined)
      return answer?.(m.why)
  }
  const { id } = m
  switch (m.t) {
    case 'join':
      set({ guests: [...state.guests.filter((g) => g.id !== id), { id }] })
      if (last) send({ t: 'at', ...last })
      return
    case 'leave': {
      const h = held.get(id)
      if (h) share.stage(h.s)?.release(h.c)
      held.delete(id)
      places.delete(id)
      return set({ guests: state.guests.filter((g) => g.id !== id) })
    }
    case 'name':
      return guest(id, { name: cleanName(m.name) ?? undefined })
    case 'at':
    case 'tap':
      place(id, { s: m.s, c: m.c, x: m.x, y: m.y })
      return emit({ id, kind: m.t })
    case 'away':
      places.delete(id)
      guest(id, { at: undefined })
      return emit({ id, kind: 'away' })
    case 'move':
    case 'drop': {
      if (m.t === 'move') held.set(id, { s: m.s, c: m.c })
      else held.delete(id)
      share.stage(m.s)?.carry(m.c, m.x, m.y, m.t === 'drop')
      if (m.s === 'board') share.kept.set(m.c, [m.x, m.y])
      // Their cursor stays on the card it is holding.
      const at = places.get(id), same = at?.s === m.s && at.c === m.c
      place(id, { s: m.s, c: m.c, x: same ? at.x : 0.5, y: same ? at.y : 0.2 })
      return emit({ id, kind: 'at' })
    }
    case 'tidy':
      return share.stage(m.s)?.layout('glide')
  }
}

function open() {
  if (!url || ws || document.hidden) return
  const line = new WebSocket(url)
  ws = line
  line.onmessage = (e) => {
    let all: Hear[]
    try {
      all = ([] as Hear[]).concat(JSON.parse(String(e.data)) as Hear | Hear[])
    } catch {
      return
    }
    if (all[0]?.t === 'hello') tries = 0
    all.forEach(hear)
  }
  line.onclose = () => {
    if (ws !== line) return
    ws = null
    for (const g of state.guests) hear({ t: 'leave', id: g.id })
    set({ on: false, all: 1 })
    // Down or over the daily allowance: ask again, less and less often, and not all at the same moment.
    clearTimeout(retry)
    if (!document.hidden && tries < 6) retry = window.setTimeout(open, 2000 * 2 ** tries++ * (0.6 + Math.random() * 0.8))
  }
}

/** Joins the room while the page is being looked at, and leaves when it isn't. */
export function start() {
  if (!url || navigator.webdriver) return
  try {
    const name = cleanName(localStorage.getItem(NAME))
    if (name) set({ name })
  } catch {
    // No saved name, then.
  }
  share.listen(moved)
  let rest = 0
  const look = () => {
    clearTimeout(rest)
    if (!document.hidden) {
      tries = 0
      return open()
    }
    away()
    rest = window.setTimeout(() => ws?.close(), 30_000)
  }
  // What is on screen decides what is worth hearing about.
  const on = new Set<Section>()
  const io = new IntersectionObserver((all) => {
    for (const e of all) on[e.isIntersecting ? 'add' : 'delete'](e.target.id as Section)
    seen = SECTIONS.filter((s) => on.has(s))
    send({ t: 'see', s: seen })
  })
  for (const s of SECTIONS) {
    const el = document.getElementById(s)
    if (el) io.observe(el)
  }
  document.addEventListener('visibilitychange', look)
  open()
  return () => {
    io.disconnect()
    document.removeEventListener('visibilitychange', look)
    clearTimeout(rest)
    clearTimeout(retry)
    share.listen(null)
    clearInterval(hold)
    const line = ws
    ws = null
    line?.close()
    places.clear()
    share.kept.clear()
    set(alone)
  }
}
