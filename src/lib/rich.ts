export type Piece = { text: string; href?: string }

/** Splits text into plain pieces and [links](address). */
export function pieces(text: string): Piece[] {
  const all: Piece[] = []
  let from = 0
  for (const m of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    if (m.index > from) all.push({ text: text.slice(from, m.index) })
    all.push({ text: m[1]!, href: m[2]! })
    from = m.index + m[0].length
  }
  if (from < text.length) all.push({ text: text.slice(from) })
  return all
}
