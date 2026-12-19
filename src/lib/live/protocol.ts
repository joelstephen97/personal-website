/**
 * What visitors' browsers tell each other, through the server in `live/`.
 * A name is the only thing anyone can write. Everything else is a place, a card or a section.
 */
export const SECTIONS = ['top', 'opus', 'career', 'scamshield', 'skills', 'contact'] as const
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

/** The server picks the number. The colour follows from it, and so does the name until someone gives their own. */
export type Guest = { id: number; name?: string; at?: Spot }
export type Hear = { t: 'hello'; you: number; here: Guest[] } | { t: 'join'; id: number } | { t: 'leave'; id: number } | { t: 'full' } | (Say & { id: number })

export const LONGEST = 20
const TAKEN = /^(?:joel|joel stephen|stephen|agent|thinking|admin|you)$/i
const SCRIPTS = [/^[\p{Script=Latin}\p{M} '.-]+$/u, /^[\p{Script=Arabic}\p{M} '.-]+$/u, /^[\p{Script=Devanagari}\p{M} '.-]+$/u, /^[\p{Script=Malayalam}\p{M} '.-]+$/u, /^[\p{Script=Cyrillic}\p{M} '.-]+$/u, /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{M} '.-]+$/u]
/**
 * A name fit to show to strangers, or null. Letters only, so no links, numbers or invisible characters,
 * and from one alphabet, so nobody can pass for someone else with lookalike letters.
 */
export function cleanName(v: unknown): string | null {
  if (typeof v !== 'string' || v.length > 80) return null
  const name = v.normalize('NFKC').replace(/\s+/g, ' ').trim()
  if ([...name].length > LONGEST || !/\p{L}/u.test(name) || /\p{M}{3}/u.test(name) || TAKEN.test(name)) return null
  // A dot between letters reads as a web address.
  if (/\.\S/.test(name) && !/^(?:\p{L}\.)+(?: |$)/u.test(name)) return null
  return SCRIPTS.some((s) => s.test(name)) ? name : null
}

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
