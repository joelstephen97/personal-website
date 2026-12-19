'use client'
import type { CSSProperties, ReactNode } from 'react'
import { Factory, LockOpen, ShieldAlert } from 'lucide-react'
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

/** Software Factory: work arrives from three tools, passes through, and comes out done. */
export function FactoryScene() {
  return (
    <Scene>
      {([['GitHub', 17], ['Jira', 44], ['Slack', 71]] as const).map(([name, y], i) => {
        const p = `M58 ${y}C78 ${y} 78 44 100 44`
        return (
          <g key={name}>
            <path d={p} fill="none" stroke="var(--edge)" strokeWidth="1.5" />
            <rect x="10" y={y - 10} width="48" height="20" rx="6.5" fill="var(--chip)" stroke="var(--chip-line)" />
            <text x="34" y={y + 3.6} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--ink)">{name}</text>
            <circle className="parcel" r="3" fill="var(--hue)" style={{ ...d(i * 1.2), offsetPath: `path("${p}")` }} />
          </g>
        )
      })}
      <path d="M128 44h32" stroke="var(--edge)" strokeWidth="1.5" />
      <g className="thump"><rect x="98" y="28" width="32" height="32" rx="10" fill="var(--hue)" /><Factory x={106} y={36} width={16} height={16} color="var(--plate)" strokeWidth={2.2} /></g>
      {[0, 1.2, 2.4].map((t) => (
        <g key={t} className="ship" style={d(t + 1.05)}>
          <rect x="158" y="27" width="50" height="34" rx="7" fill="var(--chip)" stroke="var(--chip-line)" />
          <path d="M166 37h26M166 44h16" stroke="var(--ink-3)" strokeWidth="2.5" {...round} />
          <circle cx="197" cy="51" r="6" fill="var(--hue)" /><path d="m194.3 51.2 1.9 1.9 3.5-3.8" fill="none" stroke="var(--plate)" strokeWidth="1.6" {...round} />
        </g>
      ))}
    </Scene>
  )
}

/** ScamShield: an address is read, and the one wrong letter gives it away. */
export function ScamScene() {
  return (
    <Scene>
      <defs><clipPath id="scam-bar"><rect x="10" y="14" width="200" height="28" rx="9" /></clipPath><linearGradient id="scam-light"><stop offset="0" stopColor="var(--ink)" stopOpacity="0" /><stop offset="1" stopColor="var(--ink)" stopOpacity=".28" /></linearGradient></defs>
      <rect x="10" y="14" width="200" height="28" rx="9" fill="var(--chip)" stroke="var(--chip-line)" />
      <LockOpen x={20} y={21} width={14} height={14} color="var(--ink-3)" strokeWidth={2.2} />
      <text x="42" y="32.5" fontSize="13" fontWeight="560" fill="var(--ink)">paypa<tspan className="bad">1</tspan>-login.com</text>
      <g clipPath="url(#scam-bar)"><rect className="sweep" x="-40" y="14" width="50" height="28" fill="url(#scam-light)" /></g>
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
