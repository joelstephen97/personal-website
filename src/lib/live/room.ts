import { useSyncExternalStore } from 'react'
import { cleanName, SECTIONS, type Guest, type Hear, type Say, type Section, type Spot } from './protocol'
import { share } from './share'

/**
 * The line to everyone else on the page. If it's missing, full or down, nothing changes for the visitor:
 * the page works the same, on their own.
 */
const url = process.env.NEXT_PUBLIC_LIVE_URL
export const live = Boolean(url)
const NAME = 'name'
/** Sent at most this often. Movement between the points is smoothed on arrival. */
const EVERY = 60

type State = { on: boolean; me: number; name?: string; guests: readonly Guest[] }
const alone: State = { on: false, me: 0, guests: [] }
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
const held = new Map<number, { s: Section; c: string }>()

const send = (m: Say) => {
  if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m))
}

let queued: Say | null = null
let timer = 0
let sent = 0
/** Movement is thinned out, and only sent when someone is there to see it. */
function stream(m: Say) {
  if (!state.guests.length) return
  queued = m
  if (timer) return
  timer = window.setTimeout(() => {
    timer = 0
    sent = performance.now()
    if (queued) send(queued)
    queued = null
  }, Math.max(0, EVERY - (performance.now() - sent)))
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
export function away() {
  last = null
  drop()
  if (state.guests.length) send({ t: 'away' })
}

/** The visitor moved a card. */
function moved(m: Say) {
  dragging = m.t === 'move'
  clearInterval(hold)
  if (dragging) {
    // A card held still is still held, so keep saying so.
    hold = window.setInterval(() => stream(m), 1500)
    return stream(m)
  }
  drop()
  if (state.guests.length) send(m)
}

/** Returns false if the name can't be used. */
export function rename(raw: string) {
  const name = cleanName(raw)
  if (!name) return false
  try {
    localStorage.setItem(NAME, name)
  } catch {
    // Private windows may refuse. The name still holds for this visit.
  }
  set({ name })
  send({ t: 'name', name })
  return true
}

const guest = (id: number, change: Partial<Guest>) => set({ guests: state.guests.map((g) => (g.id === id ? { ...g, ...change } : g)) })
function place(id: number, at: Spot) {
  places.set(id, at)
  // React only needs to know when someone changes section.
  if (state.guests.find((g) => g.id === id)?.at?.s !== at.s) guest(id, { at })
}

function hear(m: Hear) {
  if (m.t === 'full') return
  if (m.t === 'hello') {
    for (const g of m.here) if (g.at) places.set(g.id, g.at)
    set({ on: true, me: m.you, guests: m.here })
    if (state.name) send({ t: 'name', name: state.name })
    if (last) send({ t: 'at', ...last })
    return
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
    let m: Hear
    try {
      m = JSON.parse(String(e.data)) as Hear
    } catch {
      return
    }
    if (m.t === 'hello') tries = 0
    hear(m)
  }
  line.onclose = (e) => {
    if (ws !== line) return
    ws = null
    for (const g of state.guests) hear({ t: 'leave', id: g.id })
    set({ on: false })
    // Full, down or over the daily allowance: ask again, but less and less often.
    clearTimeout(retry)
    if (!document.hidden && tries < 6) retry = window.setTimeout(open, (e.code === 1013 ? 30_000 : 1000) * 2 ** tries++)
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
  document.addEventListener('visibilitychange', look)
  open()
  return () => {
    document.removeEventListener('visibilitychange', look)
    clearTimeout(rest)
    clearTimeout(retry)
    share.listen(null)
    clearInterval(hold)
    const line = ws
    ws = null
    line?.close()
    places.clear()
    set(alone)
  }
}
