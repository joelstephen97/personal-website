import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { site } from '@/content/site'
import { projects, type ProjectId } from '@/content/work'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = `${site.name}, ${site.role}, as a canvas of connected projects`

// Satori reads neither CSS variables nor oklch, so this is the dark palette written out.
const c = { bg: '#0c121f', node: '#1c2638', line: '#2c374c', ink: '#f3f5fb', soft: '#b0b9cb', person: '#ff7043' }
const hues: Record<ProjectId, string> = { pd: '#f472b6', wc: '#4cc9ee', sf: '#fbbf45', ss: '#4ade9b' }
const font = (name: string) => readFile(join(process.cwd(), `src/fonts/canvas-sans-${name}.ttf`))

const X = 828, W = 312, H = 92, GAP = 24, TOP = 95
const from = { x: 742, y: 315 }
const row = (i: number) => TOP + i * (H + GAP)

export default async function Image() {
  const [name, strong, text] = await Promise.all([font('name'), font('strong'), font('text')])
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', background: c.bg, color: c.ink, fontFamily: 'Strong' }}>
      <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs><pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.6" fill="#27324a" /></pattern></defs>
        <rect width="1200" height="630" fill="url(#dots)" />
        {projects.map((p, i) => {
          const y = row(i) + H / 2, m = (from.x + X) / 2, r = 18 * Math.sign(y - from.y)
          return <path key={p.id} d={`M${from.x} ${from.y}H${m - 18}Q${m} ${from.y} ${m} ${from.y + r}V${y - r}Q${m} ${y} ${m + 18} ${y}H${X}`} fill="none" stroke={hues[p.id]} strokeWidth="3.5" />
        })}
        <rect x={from.x - 7} y={from.y - 13} width="14" height="26" rx="7" fill={c.person} />
      </svg>
      <div style={{ position: 'absolute', left: 72, top: 0, width: 660, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'Name', fontSize: 132, lineHeight: 0.94, letterSpacing: -6 }}><span>Joel</span><span>Stephen</span></div>
        <div style={{ display: 'flex', fontSize: 34, marginTop: 34 }}>{site.role}</div>
        <div style={{ display: 'flex', fontFamily: 'Text', fontSize: 28, lineHeight: 1.4, marginTop: 12, color: c.soft, width: 560 }}>I build canvases where people and AI work on the same thing at the same time.</div>
      </div>
      {projects.map((p, i) => (
        <div key={p.id} style={{ position: 'absolute', left: X, top: row(i), width: W, height: H, display: 'flex', alignItems: 'center', paddingLeft: 26, gap: 18, borderRadius: 22, background: c.node, border: `1.5px solid ${c.line}` }}>
          <div style={{ width: 16, height: 42, borderRadius: 8, background: hues[p.id] }} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 26 }}>{p.title}</span>
            <span style={{ fontFamily: 'Text', fontSize: 20, color: c.soft }}>{p.by}</span>
          </div>
        </div>
      ))}
    </div>,
    { ...size, fonts: [{ name: 'Name', data: name }, { name: 'Strong', data: strong }, { name: 'Text', data: text }] },
  )
}
