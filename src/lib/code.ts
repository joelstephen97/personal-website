export type Token = { text: string; kind?: 'word' | 'name' | 'text' | 'note' | 'number' }
const PARTS = /(\/\/[^\n]*)|('[^'\n]*'|`[^`]*`)|\b(const|let|return|if|for|of|in|function|new|void|true|false|null|export|import|from|type|class|this|async|await)\b|\b(\d[\d_.]*)\b|([A-Za-z_$#][\w$]*)(?=\()/g

/** Just enough to colour short TypeScript samples while the site is built, so no highlighter is sent to the browser. */
export function tokens(code: string): Token[] {
  const all: Token[] = []
  let from = 0
  for (const m of code.matchAll(PARTS)) {
    if (m.index > from) all.push({ text: code.slice(from, m.index) })
    all.push({ text: m[0], kind: m[1] ? 'note' : m[2] ? 'text' : m[3] ? 'word' : m[4] ? 'number' : 'name' })
    from = m.index + m[0].length
  }
  if (from < code.length) all.push({ text: code.slice(from) })
  return all
}
