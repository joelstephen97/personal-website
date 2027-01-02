import type { Pt } from '@/lib/canvas/wire'
import { between, clamp, ease, fly, hump, lerp, rise, span, springy, type Shot } from './move'
import { along } from './word'

/**
 * The film. Nothing here knows about React or the page: give it a time, and it says where everything is.
 * One camera move, no cuts: a dot, a word made of dots, a workflow inside one of them, and back out to the same dot.
 */
export const DOTS = 120
/** The dot the camera dives into. */
export const DOOR = 58
/** Flow units for one unit of the word, and the size of a dot. Huge, because there is a whole workflow inside one. */
const SCALE = 150
export const DOT = 1300
export const LENGTH = 38

export const chapters = [
  { at: 0, name: 'Hello', text: `${DOTS} nodes and ${DOTS - 1} edges. Pause, and drag any of them.` },
  { at: 6.6, name: 'Dive', text: 'One smooth zoom into a single node.' },
  { at: 9.3, name: 'Build', text: 'The light arrives, and then the card opens.' },
  { at: 13.3, name: 'Rope', text: 'A connection line with some weight to it.' },
  { at: 16.8, name: 'Run', text: 'A lost suitcase finds its way home.' },
  { at: 23.5, name: 'Shuffle', text: 'The nodes change places. Every line finds a new way round.' },
  { at: 30, name: 'Back out', text: 'All the way back to one node, and round again.' },
] as const
export const chapterAt = (t: number) => chapters.findLastIndex((c) => t >= c.at)

export const stepIds = ['bag', 'tag', 'belts', 'cameras', 'match', 'home'] as const
export type StepId = (typeof stepIds)[number]
export const stepNames: Record<StepId, string> = { bag: 'Bag missing', tag: 'Read the tag', belts: 'Search the belts', cameras: 'Ask the cameras', match: 'Is it the one?', home: 'Send it home' }
export const links: [StepId, StepId][] = [['bag', 'tag'], ['tag', 'belts'], ['tag', 'cameras'], ['belts', 'match'], ['cameras', 'match'], ['match', 'home']]
export const linkId = (a: string, b: string) => `${a}>${b}`

/** The same story, composed for a wide screen or a tall one. */
export type Cut = { room: { w: number; h: number }; rows: Record<StepId, Pt>; ring: Pt; /** The size of a card in the ring. */ small: number; near: number }
export const cuts = {
  wide: { room: { w: 1680, h: 820 }, rows: { bag: { x: -660, y: 0 }, tag: { x: -335, y: 0 }, belts: { x: 0, y: -165 }, cameras: { x: 0, y: 165 }, match: { x: 335, y: 0 }, home: { x: 660, y: 0 } }, ring: { x: 470, y: 270 }, small: 1, near: 760 },
  tall: { room: { w: 640, h: 1260 }, rows: { bag: { x: 0, y: -434 }, tag: { x: 0, y: -202 }, belts: { x: -148, y: 30 }, cameras: { x: 148, y: 30 }, match: { x: 0, y: 262 }, home: { x: 0, y: 494 } }, ring: { x: 200, y: 410 }, small: 0.78, near: 400 },
} satisfies Record<string, Cut>

export type Dot = Pt & { s: number; /** How brightly it is lit. */ glow: number; /** How far its line to the next dot is there. */ line: number }
export type Step = Pt & { s: number; o: number; turn: number; state: 'idle' | 'running' | 'done' }
export type Line = { drawn: number; /** Where the light is, from 0 to 1. */ spark: number | null; bag: number | null; /** An end nobody has plugged in yet, and how much it sags. */ loose: Pt | null; sag: number }
export type Frame = { dots: Dot[]; /** 0 is a dot, 1 is a room. */ open: number; steps: Record<StepId, Step>; lines: Record<string, Line>; hand: (Pt & { press: boolean }) | null; shot: Shot }

const place = (u: number): Pt => {
  const p = along(u)
  return { x: p.x * SCALE, y: p.y * SCALE }
}
const share = (i: number) => i / (DOTS - 1)
const word = Array.from({ length: DOTS }, (_, i) => place(share(i)))
/** Everything starts and ends here. */
export const centre = word[DOOR]!
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
/** How many dots away from the door. The closest ones sit in the middle of the flower. */
const rank = word.map((_, i) => (i === DOOR ? 0 : Math.abs(i - DOOR) * 2 - (i < DOOR ? 1 : 0))).map((r) => Math.min(r, DOTS - 1))

/** A light running through the word. */
const wave = (t: number, i: number, from: number, to: number) => {
  const d = (share(i) - lerp(-0.12, 1.12, span(t, from, to))) / 0.055
  return t <= from || t >= to ? 0 : Math.exp(-d * d)
}

function dot(t: number, i: number): Dot {
  const u = share(i), home = word[i]!, far = rank[i]!
  // A seed head opens, turning as it goes.
  const open = springy(t - 1 - far * 0.006, 1, 0.24), a = far * GOLDEN + 1.5 * rise(span(t, 1, 3.8)), r = Math.sqrt(far) * DOT * 1.02 * open
  const seed = { x: centre.x + Math.cos(a) * r, y: centre.y + Math.sin(a) * r }
  // Then the dots are pulled onto the line, the first letters first, each on a curve of its own.
  const from = 2.7 + u * 1.7, k = ease(span(t, from, from + 1.05)), p = between(seed, home, k)
  const swing = hump(k) * 0.16, at = { x: p.x + (home.y - seed.y) * swing, y: p.y - (home.x - seed.x) * swing }
  const line = span(t, from + 1, from + 1.25)
  const lit = Math.max(wave(t, i, 4.9, 6.5), wave(t, i, 31.6, 33.5))
  const breath = far ? 1 : 1 - 0.3 * hump(span(t, 0.5, 1.1)) ** 2
  if (t < 33.4) return { ...at, s: breath * (1 + lit * 0.34), glow: lit, line }
  // At the end the thread is reeled in along its own path.
  const late = (1 - Math.abs(u - share(DOOR)) / 0.52) * 1.1, e = ease(span(t, 33.5 + late, 35.3 + late), 2.4)
  const full = far ? 1 : 1 + 0.5 * ease(span(t, 34.2, 36.3)) * (1 - springy(t - 36.4, 0.5, 0.4))
  return { ...place(lerp(u, share(DOOR), e)), s: full * (1 + lit * 0.34), glow: lit, line: far ? 1 - span(e, 0.93, 1) : 1 }
}

/** When each card opens, and when the suitcase reaches and leaves it. */
const opens: Record<StepId, number> = { bag: 9.45, tag: 10.5, belts: 11.4, cameras: 11.55, match: 12.4, home: 12.95 }
const works: Record<StepId, [number, number]> = { bag: [16.9, 17.5], tag: [18.1, 18.85], belts: [19.5, 20.5], cameras: [19.5, 20.75], match: [21.35, 22.1], home: [22.7, 23.1] }
/** The last connection is made by hand. */
const grab = 14.3, plug = 15.75

function step(t: number, id: StepId, i: number, cut: Cut): Step {
  const row = cut.rows[id], n = stepIds.length
  const s = springy(t - opens[id], 0.55, 0.34)
  // Gathered into a deck, sent round in a ring, and dealt back out.
  const deck = ease(span(t, 23.6 + i * 0.05, 24.35 + i * 0.05)), ring = springy(t - 24.75 - i * 0.07, 0.8, 0.2), back = springy(t - 28.35 - i * 0.09, 0.75, 0.24)
  const a = (i / n) * Math.PI * 2 - Math.PI * 0.75 + ease(span(t, 24.9, 28.3), 2) * Math.PI * 2
  const pile = { x: (i - 2.5) * 5, y: (i - 2.5) * -5 }, round = { x: Math.cos(a) * cut.ring.x, y: Math.sin(a) * cut.ring.y }
  const p = between(between(between(row, pile, deck), round, ring), row, back)
  const [from, to] = works[id]
  // Work lands on a card, and the card gives a little.
  const hit = hump(span(t, from, from + 0.28)) * 0.045 + hump(span(t, to, to + 0.3)) * 0.06
  return { ...p, s: lerp(0.5, 1, s) * lerp(1, cut.small, clamp(ring) * (1 - clamp(back))) + hit, o: span(t, opens[id], opens[id] + 0.14), turn: (i - 2.5) * 5 * deck * (1 - clamp(ring)), state: t >= from && t < to ? 'running' : t >= to && t < 23.6 ? 'done' : 'idle' }
}

/** Where a card's line starts or ends when nothing has moved. */
const port = (p: Pt, side: 1 | -1, cut: Cut): Pt => (cut.room.w > cut.room.h ? { x: p.x + side * CARD.w / 2, y: p.y } : { x: p.x, y: p.y + side * CARD.h / 2 })
export const CARD = { w: 224, h: 150 }

function hand(t: number, cut: Cut): Frame['hand'] {
  if (t < 13.3 || t > 16.7) return null
  const a = port(cut.rows.match, 1, cut), b = port(cut.rows.home, -1, cut), off = { x: a.x + 130, y: a.y + 360 }, dx = b.x - a.x, dy = b.y - a.y
  if (t < grab) return { ...between(off, a, ease(span(t, 13.35, grab - 0.1))), press: t > grab - 0.08 }
  // It overshoots, swings past, and comes back to the card.
  const k = ease(span(t, grab + 0.05, plug), 2), swing = Math.sin(k * Math.PI * 2) * (1 - k * 0.35)
  const on = { x: lerp(a.x, b.x, k) + dy * 0.45 * swing, y: lerp(a.y, b.y, k) + dx * 0.9 * swing + 44 * hump(k) }
  return t < plug ? { ...on, press: true } : { ...between(b, { x: b.x - 40, y: b.y + 420 }, ease(span(t, plug + 0.3, 16.7))), press: false }
}

function line(t: number, a: StepId, b: StepId, held: Frame['hand']): Line {
  const byHand = b === 'home', runs = works[a][1], arrives = works[b][0]
  const bag = t > runs && t < arrives ? ease(span(t, runs, arrives), 2) : null
  const from = opens[b] - 0.55, lit = span(t, from, opens[b] + 0.02)
  if (byHand) return { drawn: t >= grab ? 1 : 0, spark: t > plug && t < plug + 0.6 ? rise(span(t, plug, plug + 0.6)) : null, bag, loose: t >= grab && t < plug && held ? { x: held.x, y: held.y } : null, sag: t < plug ? 1 : 0 }
  return { drawn: rise(lit), spark: lit > 0 && lit < 1 ? rise(lit) : null, bag, loose: null, sag: 0 }
}

/** Where the suitcase is. Cameras and belts work at the same time, so the camera looks between them. */
function follow(t: number, cut: Cut): Pt {
  const r = cut.rows, mid = between(r.belts, r.cameras, 0.5)
  const stops: [number, Pt][] = [[16.8, r.bag], [works.bag[1], r.bag], [works.tag[0], r.tag], [works.tag[1], r.tag], [19.5, mid], [20.75, mid], [works.match[0], r.match], [works.match[1], r.match], [works.home[0], r.home]]
  const i = stops.findLastIndex(([at]) => t >= at)
  if (i < 0) return stops[0]![1]
  const next = stops[i + 1]
  return next ? between(stops[i]![1], next[1], ease(span(t, stops[i]![0], next[0]), 2)) : stops[i]![1]
}
/** A camera has weight: it looks at where things are around now, not exactly now. */
const soft = (t: number, f: (t: number) => Pt, over = 0.55): Pt => {
  let x = 0, y = 0
  for (let i = -6; i <= 6; i++) {
    const p = f(t + (i / 6) * over)
    x += p.x / 13
    y += p.y / 13
  }
  return { x, y }
}

/** The camera. `ratio` is the height of the window over its width, so each shot fits whatever shape it is. */
function camera(t: number, cut: Cut, ratio: number): Shot {
  const fit = (x: number, y: number, w: number, h: number): Shot => ({ x, y, w: Math.max(w, h / ratio) })
  const { room } = cut, at = (p: Pt): Pt => ({ x: centre.x + p.x, y: centre.y + p.y })
  const start = fit(centre.x, centre.y, DOT * 7, DOT * 5), all = fit(0, 0, 454 * SCALE, 232 * SCALE), whole = fit(centre.x, centre.y, room.w * 1.03, room.h * 1.03)
  const near = (p: Pt): Shot => ({ ...at(p), w: Math.min(whole.w, cut.near * (ratio > 1 ? 1.15 : 1.1)) })
  const walk = near(soft(t, (v) => between(cut.rows.bag, cut.rows.match, ease(span(v, 10.2, 12.8), 2)), 0.3))
  const drift = (s: Shot, from: number, to: number, k: number): Shot => ({ ...s, w: s.w * lerp(1, k, span(t, from, to)) })
  if (t < 4.6) return fly(start, all, ease(span(t, 0.9, 4.6), 2.2))
  if (t < 6.6) return drift(all, 4.6, 6.6, 0.97)
  if (t < 9.2) return fly(drift(all, 4.6, 6.6, 0.97), whole, ease(span(t, 6.6, 9.2), 2.6))
  if (t < 12.9) return fly(whole, walk, ease(span(t, 9.2, 10.3), 2.2))
  if (t < 16.5) return fly(near(cut.rows.match), whole, ease(span(t, 12.9, 13.9), 2.2))
  if (t < 23.6) {
    const on = near(soft(t, (v) => follow(v, cut)))
    return t < 17.3 ? fly(whole, on, ease(span(t, 16.5, 17.3), 2.2)) : t < 22.9 ? on : fly(on, whole, ease(span(t, 22.9, 23.6), 2.2))
  }
  if (t < 30) return whole
  if (t < 33.3) return fly(whole, all, ease(span(t, 30, 32.6), 2.6))
  return fly(all, start, ease(span(t, 34.1, 37.2), 2.2))
}

export function frame(t: number, cut: Cut, ratio: number): Frame {
  const held = hand(t, cut)
  return {
    dots: word.map((_, i) => dot(t, i)),
    open: ease(span(t, 8, 9.25)) * (1 - ease(span(t, 30.3, 31.5))),
    steps: Object.fromEntries(stepIds.map((id, i) => [id, step(t, id, i, cut)])) as Frame['steps'],
    lines: Object.fromEntries(links.map(([a, b]) => [linkId(a, b), line(t, a, b, held)])),
    hand: held,
    shot: camera(t, cut, ratio),
  }
}
