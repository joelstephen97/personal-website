import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 630 }
// Satori reads neither CSS variables nor oklch, so this is the dark palette written out.
const c = { bg: '#0c121f', node: '#1c2638', line: '#2c374c', ink: '#f3f5fb', soft: '#b0b9cb' }
export const hues: Record<string, string> = { 'var(--person)': '#ff7043', 'var(--ai)': '#7f9dff', 'var(--pd)': '#f472b6', 'var(--wc)': '#4cc9ee', 'var(--sf)': '#fbbf45', 'var(--ss)': '#4ade9b', 'var(--violet)': '#c49bff' }
const font = (name: string) => readFile(join(process.cwd(), `src/fonts/canvas-sans-${name}.ttf`))

const X = 768, W = 372, H = 92, GAP = 24
const from = { x: 690, y: 315 }

type Card = { title: string; by: string; hue: string }
/** A share picture in the look of the site: words on the left, a small graph on the right. */
export async function share({ height = size.height, lines, big, under, text, hue, cards }: { height?: number; lines: string[]; big: number; under?: string; text: string; hue: string; cards: Card[] }) {
  const [name, strong, plain] = await Promise.all([font('name'), font('strong'), font('text')])
  const top = (size.height - cards.length * H - (cards.length - 1) * GAP) / 2
  const row = (i: number) => top + i * (H + GAP)
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', background: c.bg, color: c.ink, fontFamily: 'Strong' }}>
      <svg width="1200" height={height} viewBox={`0 0 1200 ${height}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs><pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.6" fill="#27324a" /></pattern></defs>
        <rect width="1200" height={height} fill="url(#dots)" />
      </svg>
      <div style={{ position: 'absolute', left: 0, top: (height - size.height) / 2, width: 1200, height: 630, display: 'flex' }}>
      <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: 'absolute', left: 0, top: 0 }}>
        {cards.map((p, i) => {
          const y = row(i) + H / 2, m = (from.x + X) / 2, r = Math.min(18, Math.abs(y - from.y) / 2) * Math.sign(y - from.y)
          return <path key={p.title} d={r ? `M${from.x} ${from.y}H${m - 18}Q${m} ${from.y} ${m} ${from.y + r}V${y - r}Q${m} ${y} ${m + 18} ${y}H${X}` : `M${from.x} ${from.y}H${X}`} fill="none" stroke={hues[p.hue]} strokeWidth="3.5" />
        })}
        <rect x={from.x - 7} y={from.y - 13} width="14" height="26" rx="7" fill={hues[hue]} />
      </svg>
      <div style={{ position: 'absolute', left: 72, top: 0, width: 590, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'Name', fontSize: big, lineHeight: big > 100 ? 0.94 : 1.02, letterSpacing: big * -0.045 }}>{lines.map((l) => <span key={l}>{l}</span>)}</div>
        {under && <div style={{ display: 'flex', fontSize: 34, marginTop: 34 }}>{under}</div>}
        <div style={{ display: 'flex', fontFamily: 'Text', fontSize: 28, lineHeight: 1.4, marginTop: under ? 12 : 28, color: c.soft, width: 570 }}>{text}</div>
      </div>
      {cards.map((p, i) => (
        <div key={p.title} style={{ position: 'absolute', left: X, top: row(i), width: W, height: H, display: 'flex', alignItems: 'center', paddingLeft: 26, gap: 18, borderRadius: 22, background: c.node, border: `1.5px solid ${c.line}` }}>
          <div style={{ width: 16, height: 42, borderRadius: 8, background: hues[p.hue] }} />
          <div style={{ display: 'flex', flexDirection: 'column', width: 300, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 24 }}>{p.title}</span>
            <span style={{ fontFamily: 'Text', fontSize: 18, color: c.soft }}>{p.by}</span>
          </div>
        </div>
      ))}
      </div>
    </div>,
    { ...size, height, fonts: [{ name: 'Name', data: name }, { name: 'Strong', data: strong }, { name: 'Text', data: plain }] },
  )
}
