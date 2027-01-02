/** Something quick search can lead to. `also` holds words people might type that are not on screen, and `called` holds other names for it, as good as its own. */
export type Place = { name: string; by: string; to: string; kind: Kind; hue?: string; also?: string; called?: string }
export type Kind = 'Pages' | 'In the pages' | 'Skills' | 'Get in touch'
export const kinds: Kind[] = ['Pages', 'Get in touch', 'Skills', 'In the pages']

const plain = (t: string) => t.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
const split = (t: string) => plain(t).split(/[^\p{L}\p{N}+#]+/u).filter(Boolean)

/** How well a place fits. Every word typed has to start a word in it, and the name counts most. Zero is no fit. */
export function fit(p: Place, typed: string) {
  const asked = split(typed)
  if (!asked.length) return 0
  const name = plain(p.name), names = split(`${p.name} ${p.called ?? ''}`), rest = split(`${p.by} ${p.also ?? ''}`)
  let score = 0
  for (const w of asked) {
    if (names.includes(w)) score += 12
    else if (names.some((n) => n.startsWith(w))) score += 8
    else if (rest.includes(w)) score += 4
    else if (rest.some((n) => n.startsWith(w))) score += 2
    else return 0
  }
  return score + (name.startsWith(plain(typed).trim()) ? 10 : 0) + (p.kind === 'Pages' ? 3 : p.kind === 'In the pages' ? 0 : 1)
}

/** The best places first, in groups. The group with the best place comes first too. */
export function search(all: Place[], typed: string, most = 9) {
  const found = all.map((p) => ({ p, s: fit(p, typed) })).filter((x) => x.s).toSorted((a, b) => b.s - a.s).slice(0, most).map((x) => x.p)
  const order = [...new Set(found.map((p) => p.kind))]
  return order.map((kind) => ({ kind, places: found.filter((p) => p.kind === kind) }))
}
