/**
 * The steps on the big canvas: one day at an airport that doesn't exist.
 * Steps come in groups of fifty, and a group is the same however many of them there are, so people on different screens share the same steps.
 */
export const GROUP = 50
export const W = 150, H = 44
const COLS = 10, PITCH_X = 194, PITCH_Y = 56, HEAD = 84
export const ROOM = { w: 2080, h: 680 }
/** Space kept for steps that get added later. */
export const SPARE = 400

const themes: [name: string, steps: string[]][] = [
  ['Check-in', ['Open the desk', 'Read passport', 'Match booking', 'Weigh bag', 'Print tag', 'Pick a seat', 'Close the desk']],
  ['Bags', ['Scan tag', 'Sort by flight', 'X-ray', 'Load cart', 'Drive to plane', 'Count bags', 'Find a lost bag']],
  ['Security', ['Open lane', 'Check pass', 'Scan tray', 'Second look', 'Return tray', 'Clear lane', 'Report']],
  ['Boarding', ['Call rows', 'Scan pass', 'Help families', 'Count seats', 'Last call', 'Close gate', 'Hand over']],
  ['Fuel', ['Read the plan', 'Work out litres', 'Send truck', 'Connect hose', 'Check for water', 'Sign off', 'Move truck']],
  ['Catering', ['Count meals', 'Special meals', 'Load trolley', 'Chill', 'Drive to plane', 'Swap trolleys', 'Seal']],
  ['Cleaning', ['Board the crew', 'Clear rows', 'Wipe tables', 'Restock', 'Check lights', 'Walk through', 'Sign off']],
  ['Crew', ['Check hours', 'Brief', 'Weather note', 'Walk to gate', 'Cabin check', 'Doors', 'Ready']],
  ['Weather', ['Read radar', 'Wind at runway', 'Fog forecast', 'Pick runway', 'Tell tower', 'Update pilots', 'Log']],
  ['Arrivals', ['Assign gate', 'Guide plane', 'Connect bridge', 'Open doors', 'Passports', 'First bag out', 'Taxi line']],
]
export const THEMES = themes.length

export type Flow = {
  /** How many steps it started with. */
  base: number
  /** How many there are now. */
  n: number
  x: Float32Array; y: Float32Array
  /** Where tidying puts each step. */
  hx: Float32Array; hy: Float32Array
  /** Lines, as pairs of steps: from, to. */
  lines: Uint32Array
  /** How many lines are in use. */
  m: number
  across: number
  /** How many pairs of lines cross. */
  crossings: number
}

function random(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0
    return s / 4294967296
  }
}

export const groupOf = (i: number) => Math.floor(i / GROUP)
export const themeOf = (g: number) => (g * 7 + Math.floor(g / THEMES)) % THEMES
export const groupName = (g: number) => `${themes[themeOf(g)]![0]} ${g + 1}`
export const stepName = (i: number) => themes[themeOf(groupOf(i))]![1][(i * 5 + groupOf(i)) % 7]!
/** Where a group's corner is. */
export const corner = (g: number, across: number) => ({ x: (g % across) * ROOM.w, y: Math.floor(g / across) * ROOM.h })

/** The shape of one group: how many steps are in each column, and what leads to what. Numbers are within the group. */
export function shape(g: number) {
  const r = random(g + 11)
  const size = [1, 6, 6, 6, 6, 6, 6, 6, 6, 1]
  for (let k = 0; k < 14; k++) {
    const a = 1 + Math.floor(r() * 8), b = 1 + Math.floor(r() * 8)
    if (a !== b && size[a]! > 3 && size[b]! < 9) { size[a]!--; size[b]!++ }
  }
  const cols: number[][] = []
  let id = 0
  for (const s of size) cols.push(Array.from({ length: s }, () => id++))
  const lines: [number, number][] = [], has = new Set<number>()
  const link = (a: number, b: number) => {
    if (has.has(a * 64 + b)) return
    has.add(a * 64 + b)
    lines.push([a, b])
  }
  for (let c = 1; c < COLS; c++) {
    const before = cols[c - 1]!, here = cols[c]!
    for (const b of here) {
      link(before[Math.floor(r() * before.length)]!, b)
      if (r() < 0.16) link(before[Math.floor(r() * before.length)]!, b)
    }
    for (const a of before) if (!lines.some(([x]) => x === a)) link(a, here[Math.floor(r() * here.length)]!)
  }
  return { cols, lines }
}

/** Puts the steps of each column in the order that makes the fewest lines cross. It sweeps back and forth, and keeps the best it has seen. */
export function order({ cols, lines }: ReturnType<typeof shape>, sweeps = 12) {
  const at = new Float64Array(GROUP), near: { in: number[]; out: number[] }[] = Array.from({ length: GROUP }, () => ({ in: [], out: [] }))
  for (const [a, b] of lines) { near[a]!.out.push(b); near[b]!.in.push(a) }
  let now = cols.map((c) => [...c])
  const number = () => now.forEach((c) => c.forEach((id, i) => (at[id] = i - (c.length - 1) / 2)))
  const crossings = () => {
    let n = 0
    for (const c of now) {
      const pairs = c.flatMap((a) => near[a]!.out.map((b) => [at[a]!, at[b]!] as const))
      for (let i = 0; i < pairs.length; i++) for (let j = i + 1; j < pairs.length; j++) if ((pairs[i]![0] - pairs[j]![0]) * (pairs[i]![1] - pairs[j]![1]) < 0) n++
    }
    return n
  }
  number()
  let best = now.map((c) => [...c]), fewest = crossings()
  for (let s = 0; s < sweeps && fewest; s++) {
    const way = s % 2 ? 'out' : 'in'
    const middle = (id: number) => {
      const l = near[id]![way]
      return l.length ? l.reduce((sum, o) => sum + at[o]!, 0) / l.length : at[id]!
    }
    for (let k = 0; k < COLS; k++) {
      const c = s % 2 ? COLS - 1 - k : k
      const key = new Map(now[c]!.map((id) => [id, middle(id)]))
      now[c] = now[c]!.toSorted((a, b) => key.get(a)! - key.get(b)! || at[a]! - at[b]!)
      now[c]!.forEach((id, i) => (at[id] = i - (now[c]!.length - 1) / 2))
    }
    const n = crossings()
    if (n < fewest) { fewest = n; best = now.map((c) => [...c]) }
  }
  return { cols: best, crossings: fewest }
}

/** Every step and line, each where it belongs. */
export function build(base: number): Flow {
  const groups = base / GROUP, across = Math.max(1, Math.round(Math.sqrt((groups * 1.9 * ROOM.h) / ROOM.w)))
  const hx = new Float32Array(base + SPARE), hy = new Float32Array(base + SPARE), all: number[] = []
  let crossings = 0
  for (let g = 0; g < groups; g++) {
    const s = shape(g), o = order(s), at = corner(g, across), first = g * GROUP
    crossings += o.crossings
    o.cols.forEach((c, cx) => c.forEach((id, i) => {
      hx[first + id] = at.x + 70 + cx * PITCH_X
      hy[first + id] = at.y + HEAD + (4 + i - (c.length - 1) / 2) * PITCH_Y
    }))
    for (const [a, b] of s.lines) all.push(first + a, first + b)
    // Groups in a row follow on from each other.
    if (g % across) all.push(first - 1, first)
  }
  const lines = new Uint32Array(all.length + SPARE * 2)
  lines.set(all)
  return { base, n: base, x: hx.slice(), y: hy.slice(), hx, hy, lines, m: all.length / 2, across, crossings }
}
