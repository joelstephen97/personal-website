import { basics, elsewhere, related, tools, type Known, type Tool } from '@/content/skills'

/** One thing a job post names. `nice` means the post itself calls it optional. */
export type Used = { name: string; tool?: Tool; where: string; to?: string; nice: boolean }
export type Near = { name: string; mine: Tool[]; nice: boolean }
export type Gone = { name: string; nice: boolean }
/** `shared` is set when it came from a link, which only carries what matched. */
export type Match = { used: Used[]; near: Near[]; gone: Gone[]; plain: number; shared?: boolean }

const known: Record<Tool, Known> = tools
const OPTIONAL = /\b(?:nice[- ]to[- ]haves?|bonus|preferred|desirable|optional|a plus|an advantage|good to have)\b/i
const REQUIRED = /\b(?:requirements?|required|must[- ]haves?|what you(?:'|’)ll (?:need|bring|do)|responsibilities|qualifications|about (?:you|us|the role)|benefits|we offer)\b/i
/** "No Java needed" doesn't ask for Java. */
const NOT = /\b(?:no|not|without|never|rather than|instead of)\s+(?:[\w+#.]+\s+){0,2}$/i

/** Splits a post into what a person would call its lines: rows, bullets and sentences. */
const lines = (text: string) => text.split(/\r?\n|(?=[•●▪])|(?<=[.;!?])\s+(?=[A-Z])/).map((l) => ({ bullet: /^\s*[•●▪*–-]/.test(l), line: l.replace(/^[\s•●▪*–-]+/, '').trim() })).filter((l) => l.line)

const names = (line: string, find: RegExp) => {
  for (const m of line.matchAll(new RegExp(find.source, find.flags.replace('g', '') + 'g'))) if (!NOT.test(line.slice(0, m.index))) return true
  return false
}

/** Reads a job post line by line, in the browser. Nothing in it is kept or sent. */
export function readJob(text: string): Match {
  const used = new Map<string, Used>(), near = new Map<string, Near>(), gone = new Map<string, Gone>()
  let optional = false, plain = 0
  /** Asked for once as a must, it is a must. */
  const add = <T extends { nice: boolean }>(to: Map<string, T>, name: string, v: T) => {
    const was = to.get(name)
    if (!was) to.set(name, v)
    else was.nice &&= v.nice
  }
  for (const { line, bullet } of lines(text)) {
    // A short line without a tool is a heading, and says how to read what follows.
    const heading = !bullet && line.length < 60 && !/[.]$/.test(line)
    if (heading && OPTIONAL.test(line)) optional = true
    else if (heading && REQUIRED.test(line)) optional = false
    const nice = optional || OPTIONAL.test(line)
    let found = false
    const hit = (find: RegExp) => names(line, find) && (found = true)
    for (const t of Object.keys(tools) as Tool[]) if (hit(known[t].find)) add(used, t, { name: t, tool: t, where: known[t].where, to: known[t].to, nice })
    for (const [name, b] of Object.entries(basics)) if (hit(b.find)) add(used, name, { name, where: b.where, to: b.to, nice })
    for (const [name, r] of Object.entries(related)) if (hit(r.find)) add(near, name, { name, mine: r.mine, nice })
    for (const [name, find] of Object.entries(elsewhere)) if (hit(find)) add(gone, name, { name, nice })
    if (!found && !heading) plain++
  }
  const musts = <T extends { nice: boolean }>(m: Map<string, T>) => [...m.values()].sort((a, b) => Number(a.nice) - Number(b.nice))
  return { used: musts(used), near: musts(near), gone: musts(gone), plain }
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const START = '#job='

/** A link that carries the names of matched tools and nothing else. It sits after the #, which browsers never send to a server. */
export const linkOf = (m: Match) => `/experience${START}${m.used.map((u) => slug(u.name)).join(',')}`
/** Reads such a link. Anything that isn't a tool I have used is ignored, so a link can't put words in my mouth. */
export function fromLink(hash: string): Match | null {
  if (!hash.startsWith(START)) return null
  const asked = new Set(hash.slice(START.length).split(','))
  const used: Used[] = [
    ...(Object.keys(tools) as Tool[]).map((t) => ({ name: t as string, tool: t, where: known[t].where, to: known[t].to, nice: false })),
    ...Object.entries(basics).map(([name, b]) => ({ name, where: b.where, to: b.to, nice: false })),
  ].filter((u) => asked.has(slug(u.name)))
  return used.length ? { used, near: [], gone: [], plain: 0, shared: true } : null
}
