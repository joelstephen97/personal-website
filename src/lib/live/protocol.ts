import { cleanName } from './name'

/**
 * What visitors' browsers tell each other, through the server in `live/`.
 * A name is the only thing anyone can write. Everything else is a place, a card or a section.
 */
export const SECTIONS = ['top', 'opus', 'career', 'writing', 'scamshield', 'skills', 'contact', 'board'] as const
export type Section = (typeof SECTIONS)[number]

/** A point inside a card, or inside a section if there's no card under it. From 0 to 1, so it fits every screen. */
export type Spot = { s: Section; c?: string; x: number; y: number }
/** Where a card is, as a share of the room its canvas has. */
export type CardAt = { s: Section; c: string; x: number; y: number }

export type Say =
  | ({ t: 'at' } & Spot)
  | ({ t: 'tap' } & Spot)
  | ({ t: 'move' } & CardAt)
  | ({ t: 'drop' } & CardAt)
  | { t: 'tidy'; s: Section }
  | { t: 'away' }
  | { t: 'name'; name: string }
  /** The sections on this person's screen. */
  | { t: 'see'; s: Section[] }

/** The server picks the number. The colour follows from it, and so does the name until someone gives their own. */
export type Guest = { id: number; name?: string; at?: Spot }
export type Hear =
  | { t: 'hello'; you: number; here: Guest[]; all: number }
  | { t: 'join' | 'leave'; id: number }
  /** How many are on the page in all, in every group. */
  | { t: 'all'; n: number }
  /** The sections other people have on screen. What happens elsewhere needn't be sent. */
  | { t: 'eyes'; s: Section[] }
  /** Steps moved on the big canvas before this person came. */
  | { t: 'moved'; all: [c: string, x: number, y: number][] }
  | { t: 'yes'; name: string }
  | { t: 'no'; why: 'rude' | 'soon' }
  | (Exclude<Say, { t: 'see' }> & { id: number })

/** People see each other in groups of this size. More cursors than that would only be noise. */
export const GROUP = 30
/** How often to send a place, in milliseconds. A crowd gets fewer, and the cursors glide for longer between them. */
export const pace = (all: number) => (all <= 10 ? 80 : all <= GROUP ? 120 : all <= 200 ? 250 : 700)

const CARD = /^[a-z0-9.]{1,16}$/
const num = (v: unknown, low: number, high: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.min(high, Math.max(low, v)) * 1e4) / 1e4 : null)

/** Reads a message from a stranger. Anything that isn't exactly one of the above is null. */
export function read(text: unknown): Say | null {
  if (typeof text !== 'string' || text.length > 160) return null
  let m: Record<string, unknown>
  try {
    const v: unknown = JSON.parse(text)
    if (!v || typeof v !== 'object') return null
    m = v as Record<string, unknown>
  } catch {
    return null
  }
  if (m.t === 'away') return { t: 'away' }
  if (m.t === 'name') {
    const name = cleanName(m.name)
    return name ? { t: 'name', name } : null
  }
  if (m.t === 'see') return Array.isArray(m.s) && m.s.length <= SECTIONS.length ? { t: 'see', s: SECTIONS.filter((id) => (m.s as unknown[]).includes(id)) } : null
  const s = SECTIONS.find((id) => id === m.s)
  if (!s) return null
  if (m.t === 'tidy') return { t: 'tidy', s }
  const c = typeof m.c === 'string' && CARD.test(m.c) ? m.c : undefined
  if (m.c !== undefined && !c) return null
  if (m.t === 'at' || m.t === 'tap') {
    const x = num(m.x, 0, 1), y = num(m.y, 0, 1)
    return x === null || y === null ? null : { t: m.t, s, ...(c && { c }), x, y }
  }
  if (m.t === 'move' || m.t === 'drop') {
    const x = num(m.x, -1, 2), y = num(m.y, -1, 2)
    return !c || x === null || y === null ? null : { t: m.t, s, c, x, y }
  }
  return null
}
