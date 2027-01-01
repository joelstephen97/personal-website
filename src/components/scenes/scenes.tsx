'use client'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { Factory, LockOpen, ShieldAlert } from 'lucide-react'
import type { SceneName } from '@/content/pages'
import { liveRef } from '@/lib/seen'

/** Small live scenes that show what a project does. They are decoration: the card's words say the same thing. */
const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties
const Scene = ({ children }: { children: ReactNode }) => <div ref={liveRef} className="plate viz"><svg viewBox="0 0 220 88" aria-hidden className="block w-full">{children}</svg></div>
const Arrow = ({ c }: { c: string }) => <path transform="scale(1.45)" d="M0 0 9.5 4 5.6 5.4 4 9.4Z" fill={c} stroke="var(--plate)" strokeWidth="1.2" strokeLinejoin="round" />
const round = { strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const lines: [path: string, at: number][] = [['M128 44c12 0 6-22 18-22', 1.5], ['M128 44c12 0 6 22 18 22', 2.1], ['M178 22c10 0 4 22 12 22', 2.9], ['M178 66c10 0 4-22 12-22', 2.9]]
const steps: [x: number, y: number, w: number, at: number][] = [[96, 36, 32, 1.1], [146, 14, 32, 1.7], [190, 36, 20, 3.1]]

/** Process Discovery: a conversation on the left becomes a map on the right, edited by a person and an agent. */
export function MapScene() {
  return (
    <Scene>
      <rect x="24" y="12" width="48" height="15" rx="7.5" fill="var(--person)" /><path d="M32 19.5h32" stroke="var(--plate)" strokeWidth="2.5" {...round} opacity=".75" />
      <rect x="10" y="33" width="56" height="23" rx="8" fill="var(--chip)" /><path d="M18 41.5h38M18 48.5h24" stroke="var(--ink-3)" strokeWidth="2.5" {...round} />
      <g className="pop" style={d(2.6)}><rect x="36" y="62" width="36" height="15" rx="7.5" fill="var(--person)" /><path d="M44 69.5h20" stroke="var(--plate)" strokeWidth="2.5" {...round} opacity=".75" /></g>
      <path d="M84 0v88" stroke="var(--hair)" />
      {lines.map(([p, t]) => <path key={p} className="draw" style={d(t)} d={p} pathLength={1} fill="none" stroke="var(--edge)" strokeWidth="1.5" />)}
      {steps.map(([x, y, w, t]) => <g key={x} className="pop" style={d(t)}><rect x={x} y={y} width={w} height="16" rx="5" fill="var(--chip)" stroke="var(--chip-line)" /><path d={`M${x + 7} ${y + 8}h${w - 14}`} stroke="var(--ink-2)" strokeWidth="2.5" {...round} /></g>)}
      <g className="pop" style={d(2.3)}><g className="nudge"><rect x="146" y="58" width="32" height="16" rx="5" fill="var(--chip)" stroke="var(--person)" /><path d="M153 66h18" stroke="var(--ink-2)" strokeWidth="2.5" {...round} /></g></g>
      <g className="cur-ai"><Arrow c="var(--ai)" /></g>
      <g className="cur-me"><Arrow c="var(--person)" /></g>
    </Scene>
  )
}

const cols = [[44], [22, 66], [12, 44, 76], [28, 60], [44]]
const colX = (c: number) => 12 + c * 43
const graph = cols.slice(0, -1).flatMap((ys, c) => ys.flatMap((y) => cols[c + 1]!.filter((b) => Math.abs(b - y) < 36).map((b) => ({ c, p: `M${colX(c) + 25} ${y}c9 0 9 ${b - y} 18 ${b - y}` }))))
/** Workflow canvas: a run travels through the graph, column by column. */
export function GraphScene() {
  return (
    <Scene>
      {graph.map(({ c, p }) => <g key={p}><path d={p} fill="none" stroke="var(--chip-line)" strokeWidth="1.5" /><path className="flow" style={d(c * 0.42 + 0.22)} d={p} pathLength={1} fill="none" stroke="var(--hue)" strokeWidth="1.75" strokeLinecap="round" /></g>)}
      {cols.flatMap((ys, c) => ys.map((y) => (
        <g key={`${c}-${y}`}>
          <rect x={colX(c)} y={y - 7} width="25" height="14" rx="4.5" fill="var(--chip)" stroke="var(--chip-line)" />
          <g className="lit" style={d(c * 0.42)}><rect x={colX(c)} y={y - 7} width="25" height="14" rx="4.5" fill="var(--hue)" /><path d={`M${colX(c) + 9} ${y}l2.6 2.6 4.8-5`} fill="none" stroke="var(--plate)" strokeWidth="1.8" {...round} /></g>
        </g>
      )))}
    </Scene>
  )
}

/** Software Factory: a ticket goes in, and a pull request and a message come out. */
export function FactoryScene() {
  const inward = 'M66 44H98', up = 'M130 44C142 44 136 24 146 24', down = 'M130 44C142 44 136 66 146 66'
  return (
    <Scene>
      {[inward, up, down].map((p) => <path key={p} d={p} fill="none" stroke="var(--edge)" strokeWidth="1.5" />)}
      <rect x="14" y="22" width="48" height="34" rx="7" fill="var(--chip)" stroke="var(--chip-line)" opacity=".55" />
      <rect x="10" y="27" width="56" height="36" rx="7" fill="var(--chip)" stroke="var(--chip-line)" />
      <text x="18" y="42" fontSize="10.5" fontWeight="620" fill="var(--ink)">Ticket</text><path d="M18 52h32" stroke="var(--ink-3)" strokeWidth="2.5" {...round} />
      {[0, 1.2, 2.4].map((t) => (
        <g key={t}>
          <circle className="parcel" r="3" fill="var(--hue)" style={{ ...d(t), offsetPath: `path("${inward}")` }} />
          {[up, down].map((p) => <circle key={p} className="parcel" r="3" fill="var(--hue)" style={{ ...d(t + 1), offsetPath: `path("${p}")` }} />)}
        </g>
      ))}
      <g className="thump"><rect x="98" y="28" width="32" height="32" rx="10" fill="var(--hue)" /><Factory x={106} y={36} width={16} height={16} color="var(--plate)" strokeWidth={2.2} /></g>
      <rect x="146" y="9" width="70" height="30" rx="7" fill="var(--chip)" stroke="var(--hue)" /><text x="153" y="22.5" fontSize="9.5" fontWeight="620" fill="var(--ink)">Pull request</text>
      <path d="M153.5 30.5h18" stroke="var(--ss)" strokeWidth="2.5" {...round} /><path d="M176 30.5h9" stroke="var(--bad)" strokeWidth="2.5" {...round} />
      <rect x="146" y="54" width="46" height="24" rx="7" fill="var(--chip)" stroke="var(--chip-line)" /><text x="169" y="69.5" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--ink)">Slack</text>
    </Scene>
  )
}

/** ScamShield: an address is read, and the one wrong letter gives it away. */
export function ScamScene() {
  // The same drawing can be on a page twice.
  const id = useId()
  return (
    <Scene>
      <defs><clipPath id={`${id}bar`}><rect x="10" y="14" width="200" height="28" rx="9" /></clipPath><linearGradient id={`${id}light`}><stop offset="0" stopColor="var(--ink)" stopOpacity="0" /><stop offset="1" stopColor="var(--ink)" stopOpacity=".28" /></linearGradient></defs>
      <rect x="10" y="14" width="200" height="28" rx="9" fill="var(--chip)" stroke="var(--chip-line)" />
      <LockOpen x={20} y={21} width={14} height={14} color="var(--ink-3)" strokeWidth={2.2} />
      <text x="42" y="32.5" fontSize="13" fontWeight="560" fill="var(--ink)">paypa<tspan className="bad">1</tspan>-login.com</text>
      <g clipPath={`url(#${id}bar)`}><rect className="sweep" x="-40" y="14" width="50" height="28" fill={`url(#${id}light)`} /></g>
      <g className="stamp"><rect x="10" y="52" width="122" height="24" rx="8" fill="var(--stop)" /><ShieldAlert x={18} y={57} width={14} height={14} color="#fff" strokeWidth={2.2} /><text x="38" y="68" fontSize="11.5" fontWeight="620" fill="#fff">Fake login page</text></g>
    </Scene>
  )
}

const strength = [0.22, 0.38, 0.55, 0.75, 1]
/** Five roles, each a step up from the last. */
export function StepsScene() {
  return (
    <Scene>
      {strength.map((o, i) => <rect key={i} className="step" style={d(i * 0.11 + 0.15)} x={10 + i * 41} y={62 - i * 11.75} width="36" height={18 + i * 11.75} rx="6" fill="var(--person)" fillOpacity={o} />)}
      <text x="28" y="75" textAnchor="middle" fontSize="10.5" fontWeight="640" fill="var(--ink)">2019</text><text x="192" y="75" textAnchor="middle" fontSize="10.5" fontWeight="680" fill="var(--node)">Now</text>
      <g className="walk"><circle cx="28" cy="54" r="5" fill="var(--ink)" stroke="var(--plate)" strokeWidth="2" /></g>
    </Scene>
  )
}

const petals = [0, 72, 144, 216, 288]
/** Flower trade app: a photo, and what the model sees in it. */
export function FlowerScene() {
  return (
    <Scene>
      <rect x="10" y="9" width="104" height="70" rx="9" fill="var(--chip)" stroke="var(--chip-line)" />
      {([[42, 36, 'var(--pd)'], [82, 44, 'var(--rose)']] as const).map(([x, y, c]) => (
        <g key={x}>
          <path d={`M${x} ${y}V74`} stroke="var(--ss)" strokeWidth="2.5" {...round} />
          <g transform={`translate(${x} ${y})`}>{petals.map((r) => <ellipse key={r} rx="5" ry="8" cy="-7" transform={`rotate(${r})`} fill={c} opacity=".85" />)}<circle r="4" fill="var(--sf)" /></g>
        </g>
      ))}
      <g className="lit" style={d(0.2)}><rect x="23" y="17" width="38" height="38" rx="5" fill="none" stroke="var(--ss)" strokeWidth="2" /></g>
      <g className="lit" style={d(0.6)}><rect x="63" y="25" width="38" height="38" rx="5" fill="none" stroke="var(--ss)" strokeWidth="2" /></g>
      <path d="M114 44h20" stroke="var(--edge)" strokeWidth="1.5" />
      {(['Healthy', 'No defects'] as const).map((t, i) => (
        <g key={t} className="lit" style={d(0.9 + i * 0.35)}><rect x="134" y={18 + i * 30} width="76" height="23" rx="7.5" fill="var(--chip)" stroke="var(--chip-line)" /><path d={`m142 ${30 + i * 30} 2.6 2.6 4.8-5`} fill="none" stroke="var(--ss)" strokeWidth="2" {...round} /><text x="155" y={33.5 + i * 30} fontSize="10" fontWeight="600" fill="var(--ink)">{t}</text></g>
      ))}
    </Scene>
  )
}

const trail: [x: number, y: number][] = [[66, 58], [88, 45], [112, 34], [137, 26]]
/** A fast canvas: a card on the move, one place per frame, and nothing else redrawn. */
export function DragScene() {
  return (
    <Scene>
      <rect x="10" y="12" width="42" height="24" rx="7" fill="var(--chip)" stroke="var(--chip-line)" /><path d="M18 24h26" stroke="var(--ink-3)" strokeWidth="2.5" {...round} />
      <path className="draw" style={d(0)} pathLength={1} d="M52 24C96 24 110 34 160 34" fill="none" stroke="var(--hue)" strokeWidth="1.75" />
      {trail.map(([x, y], i) => <g key={x} className="lit" style={d(i * 0.16)}><rect x={x} y={y - 4} width="46" height="28" rx="8" fill="none" stroke="var(--hue)" strokeWidth="1.25" strokeDasharray="3 3" opacity={0.35 + i * 0.15} /></g>)}
      <rect x="160" y="20" width="50" height="30" rx="8" fill="var(--chip)" stroke="var(--hue)" strokeWidth="1.5" /><path d="M169 31h32M169 39h20" stroke="var(--ink-2)" strokeWidth="2.5" {...round} />
      <g transform="translate(190 44)"><Arrow c="var(--person)" /></g>
    </Scene>
  )
}

const rooms = [{ x: 10, at: [[8, 12], [30, 36], [36, 10], [12, 46]] }, { x: 80, at: [[8, 10], [32, 16], [14, 40], [38, 42]] }, { x: 150, at: [[10, 34], [34, 12], [34, 46], [12, 8]] }]
const coats = ['var(--violet)', 'var(--wc)', 'var(--sf)', 'var(--pd)']
/** Live cursors: many small groups, and yours is the one you see. */
export function CrowdScene() {
  return (
    <Scene>
      {rooms.map((r, n) => (
        <g key={r.x} opacity={n === 1 ? 1 : 0.42}>
          <rect x={r.x} y="10" width="60" height="68" rx="10" fill="var(--chip)" stroke={n === 1 ? 'var(--hue)' : 'var(--chip-line)'} strokeWidth={n === 1 ? 1.75 : 1} />
          {r.at.map(([x, y], i) => <g key={i} transform={`translate(${r.x + x!} ${10 + y!})`}><g className="drift" style={d(-(i * 1.3 + n))}><Arrow c={coats[(i + n) % 4]!} /></g></g>)}
        </g>
      ))}
    </Scene>
  )
}

const values = [[26, 26], [44, 30], [62, 18]] as const
/** Configuration portal: two environments side by side, and the one row that differs. */
export function SettingsScene() {
  return (
    <Scene>
      {[10, 118].map((x) => <rect key={x} x={x} y="9" width="92" height="70" rx="9" fill="var(--chip)" stroke="var(--chip-line)" />)}
      {values.map(([y, w], i) => (
        <g key={y}>
          {i === 1 && <g className="lit" style={d(0.3)}>{[15, 123].map((x) => <rect key={x} x={x} y={y - 8} width="82" height="16" rx="5" fill="var(--hue)" opacity=".28" />)}</g>}
          <path d={`M22 ${y}h28M130 ${y}h28`} stroke="var(--ink-3)" strokeWidth="2.5" {...round} /><path d={`M60 ${y}h${w}`} stroke="var(--ink-2)" strokeWidth="2.5" {...round} />
          <path d={`M168 ${y}h${i === 1 ? 14 : w}`} stroke={i === 1 ? 'var(--hue)' : 'var(--ink-2)'} strokeWidth="2.5" {...round} />
        </g>
      ))}
    </Scene>
  )
}

const things = [[10, 'var(--ss)'], [62, 'var(--pd)'], [114, 'var(--sf)'], [166, 'var(--ai)']] as const
/** Things I build for myself: a shelf that fills up. */
export function ShelfScene() {
  return (
    <Scene>
      <path d="M8 70h204" stroke="var(--edge)" strokeWidth="2.5" {...round} />
      {things.map(([x, c], i) => {
        const y = i % 2 ? 26 : 34
        return <g key={x} className="pop" style={d(0.4 + i * 0.7)}><rect x={x} y={y} width="44" height={68 - y} rx="8" fill="var(--chip)" stroke="var(--chip-line)" /><rect x={x + 8} y={y + 8} width="12" height="12" rx="4" fill={c} /><path d={`M${x + 8} 60h26`} stroke="var(--ink-3)" strokeWidth="2.5" {...round} /></g>
      })}
    </Scene>
  )
}

const scenes: Record<SceneName, () => ReactNode> = { map: MapScene, graph: GraphScene, factory: FactoryScene, flower: FlowerScene, scam: ScamScene, drag: DragScene, crowd: CrowdScene, settings: SettingsScene, shelf: ShelfScene }
/** A picture by its name, for pages that list things. */
export function Picture({ of }: { of: SceneName }) {
  const Found = scenes[of]
  return <Found />
}
