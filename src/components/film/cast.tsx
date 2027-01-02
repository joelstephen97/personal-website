'use client'
import { createContext, memo, use, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { Handle, Position, ViewportPortal, type EdgeProps, type EdgeTypes, type NodeProps, type NodeTypes } from '@xyflow/react'
import { BaggageClaim, Camera, House, Luggage, ScanLine, Tag, TriangleAlert, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/canvas/card'
import { DOTS, type StepId } from '@/lib/film/film'
import { ROOM, type Director } from '@/lib/film/director'

const DirectorContext = createContext<Director | null>(null)
export const Directed = DirectorContext
const useDirector = () => use(DirectorContext)!

/** The colours of the site, in the order the word runs through them. */
const ramp = ['--pd', '--violet', '--ai', '--wc', '--ss', '--sf', '--person']
export const shade = (u: number) => {
  const at = Math.min(0.9999, u) * (ramp.length - 1), i = Math.floor(at)
  return `color-mix(in oklab, var(${ramp[i + 1]}) ${Math.round((at - i) * 100)}%, var(${ramp[i]}))`
}
const hue = (h: string) => ({ '--hue': h }) as CSSProperties
/** A line that runs from middle to middle needs a handle in the middle. Nobody sees it. */
const Middle = () => <Handle type="source" position={Position.Top} isConnectable={false} className="middle" />

function Dot({ id, data }: NodeProps) {
  const film = useDirector(), i = data.i as number
  return <><Middle /><i ref={film.part(id)} className="dot" style={hue(shade(i / (DOTS - 1)))} /></>
}

/** The dot with a workflow in it. It is the same node from far away and from close up. */
function Room() {
  const film = useDirector()
  return (
    <>
      <Middle />
      <div ref={film.part(ROOM)} className="room" style={hue(shade(0.49))}><p>Flight 208, one suitcase short</p></div>
    </>
  )
}

const steps: Record<StepId, { title: string; by: string; doing: string; icon: LucideIcon; hue: string; scene: ReactNode }> = {
  bag: { title: 'Bag missing', by: 'A passenger asks', doing: 'Asking for help', icon: TriangleAlert, hue: 'var(--person)', scene: <><rect x="14" y="14" width="112" height="22" rx="11" fill="var(--hue)" /><path d="M26 25h84" /><rect x="78" y="44" width="108" height="22" rx="11" fill="var(--chip)" /><path d="M90 55h60" className="soft" /></> },
  tag: { title: 'Read the tag', by: 'Number 4F 208', doing: 'Reading', icon: Tag, hue: 'var(--pd)', scene: <><rect x="40" y="12" width="120" height="56" rx="9" fill="var(--chip)" />{[52, 58, 68, 73, 84, 90, 94, 106, 112, 122, 127, 138, 144].map((x, i) => <path key={x} d={`M${x} 24v32`} className="soft" strokeWidth={i % 3 ? 2.5 : 4.5} />)}<path d="M34 40h132" className="beam-x" /></> },
  belts: { title: 'Search the belts', by: '14 belts', doing: 'Looking', icon: BaggageClaim, hue: 'var(--wc)', scene: <><path d="M14 58h172" className="belt" />{[26, 74, 122, 170].map((x, i) => <rect key={x} className="case" style={{ '--d': `${i * -0.4}s` } as CSSProperties} x={x - 14} y="28" width="28" height="22" rx="5" fill={i === 2 ? 'var(--hue)' : 'var(--chip)'} />)}</> },
  cameras: { title: 'Ask the cameras', by: '212 cameras', doing: 'Watching', icon: Camera, hue: 'var(--violet)', scene: <>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} className="screen" style={{ '--d': `${i * 0.13}s` } as CSSProperties} x={16 + (i % 3) * 58} y={12 + Math.floor(i / 3) * 31} width="52" height="25" rx="5" fill="var(--chip)" />)}</> },
  match: { title: 'Is it the one?', by: 'Two answers', doing: 'Comparing', icon: ScanLine, hue: 'var(--ai)', scene: <><rect x="26" y="18" width="52" height="42" rx="8" fill="var(--chip)" /><rect x="122" y="18" width="52" height="42" rx="8" fill="var(--chip)" /><path d="M40 39h24M136 39h24" className="soft" /><path d="m92 39 6 6 11-12" className="tick" /></> },
  home: { title: 'Send it home', by: 'Before dinner', doing: 'On its way', icon: House, hue: 'var(--ss)', scene: <><path d="M20 62h160" className="soft" /><path d="M118 62V36l24-18 24 18v26" className="roof" /><path d="M24 52c30-26 56-26 84-6" className="way" /></> },
}

function Step({ id }: NodeProps) {
  const film = useDirector(), s = steps[id as StepId]
  const status = useSyncExternalStore(film.subscribe, () => film.read().steps[id as StepId], () => 'idle' as const)
  return (
    <>
      <Handle type="target" position={Position.Left} isConnectable={false} className="middle" />
      <Handle type="source" position={Position.Right} isConnectable={false} className="middle" />
      <div ref={film.part(id)} className="step" style={hue(s.hue)} data-state={status}>
        <Card level={0} title={s.title} by={s.by} doing={s.doing} icon={s.icon} hue={s.hue} status={status} beam>
          <div className="plate viz"><svg viewBox="0 0 200 80" aria-hidden className="block w-full">{s.scene}</svg></div>
        </Card>
      </div>
    </>
  )
}

function Thread({ id, sourceX, sourceY, targetX, targetY, data }: EdgeProps) {
  const film = useDirector()
  return <path ref={film.part(id)} className="thread" style={hue(shade((data!.i as number) / (DOTS - 1)))} d={`M${sourceX} ${sourceY}L${targetX} ${targetY}`} />
}

/** React draws this once. After that the director moves it, because it swings on frames where nothing in React has changed. */
function RopeEdge({ id, target }: EdgeProps) {
  const film = useDirector()
  return (
    <g ref={film.strand(id)} className="rope" style={hue(steps[target as StepId].hue)}>
      <path className="line" pathLength={1} />
      {[0, 1, 2].map((i) => <path key={i} className="tail" pathLength={1} />)}
      {[0, 1].map((i) => <g key={i} className="cap"><circle r="6" /></g>)}
      <g className="parcel"><circle r="21" /><Luggage x={-12} y={-12} width={24} height={24} strokeWidth={2} /></g>
    </g>
  )
}

/** The dotted paper, in two sizes. */
export function Paper() {
  const film = useDirector()
  return <>{[0, 1].map((i) => <div key={i} ref={film.part(`paper-${i}`)} className="paper" aria-hidden />)}</>
}

/** A cursor in the same space as the nodes, so it zooms and pans with them. */
export function Helper() {
  const film = useDirector()
  const hand = useSyncExternalStore(film.subscribe, () => film.read().hand, () => 'away' as const)
  return (
    <ViewportPortal>
      <div ref={film.part('hand')} className="helper" data-hand={hand} aria-hidden>
        <svg width="34" height="37" viewBox="0 0 22 24"><path d="M3.4 2.3 18 9.1c1 .5.9 1.9-.1 2.2l-5.6 1.7c-.4.1-.7.4-.9.8l-2.3 5.4c-.4 1-1.9.9-2.2-.1L2 3.6c-.2-.9.6-1.7 1.4-1.3Z" fill="var(--person)" stroke="var(--node)" strokeWidth="1.6" /></svg>
      </div>
    </ViewportPortal>
  )
}

/** React Flow hands every node its position, so a plain memo renders it again each time it moves. Nothing here draws its own position, so only its id and data count. */
const same = (a: { id: string; data?: unknown }, b: { id: string; data?: unknown }) => a.id === b.id && a.data === b.data
export const nodeTypes: NodeTypes = { dot: memo(Dot, same), room: memo(Room, same), step: memo(Step, same) }
export const edgeTypes: EdgeTypes = { thread: Thread, rope: memo(RopeEdge, same) }
