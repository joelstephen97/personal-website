export type Piece = { text: string; href?: string; code?: true }

/** Splits text into plain pieces [links](address) and `code`. */
export function pieces(text: string): Piece[] {
  const all: Piece[] = []
  let from = 0
  for (const m of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`/g)) {
    if (m.index > from) all.push({ text: text.slice(from, m.index) })
    all.push(m[3] ? { text: m[3], code: true } : { text: m[1]!, href: m[2]! })
    from = m.index + m[0].length
  }
  if (from < text.length) all.push({ text: text.slice(from) })
  return all
}
