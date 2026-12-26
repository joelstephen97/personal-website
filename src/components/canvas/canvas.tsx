'use client'
import { createContext, use, useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Stage, type Plan } from '@/lib/canvas/stage'
import type { Port } from '@/lib/canvas/wire'
import { Button } from '@/components/ui/button'

const StageContext = createContext<Stage | null>(null)

/** A stage lives as long as its section does. */
export const useStage = () => useState(() => new Stage())[0]

type CanvasProps = {
  stage: Stage
  plan: Plan
  label: string
  /** Fills its section instead of fitting its cards. */
  tall?: boolean
  /** Doesn't light paths on hover. */
  quiet?: boolean
  className?: string
  children: ReactNode
}

export function Canvas({ stage, plan, label, tall, quiet, className, children }: CanvasProps) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => stage.use(plan), [stage, plan])
  useLayoutEffect(() => stage.mount(root.current!), [stage])
  return (
    <StageContext value={stage}>
      <div ref={root} role="group" aria-label={label} data-tall={tall ? '' : undefined} data-quiet={quiet ? '' : undefined} className={cn('stage', className)}>
        {children}
      </div>
    </StageContext>
  )
}

type NodeProps = { id: string; from?: string; first?: boolean; /** Stays out of sight until something brings it. */ later?: boolean; onPick?: () => void; label: string; className?: string; hue?: string; children: ReactNode }

/** A card's place on the canvas. The stage moves it, so nothing here may set its position. */
export function Node({ id, from, first, later, onPick, label, className, hue, children }: NodeProps) {
  const stage = use(StageContext)!
  const ref = useCallback((el: HTMLDivElement | null) => (el ? stage.card(id, el, from) : undefined), [stage, id, from])
  return (
    <div
      ref={ref} data-card={id} data-later={later ? '' : undefined} className={cn('node', className)} style={{ '--hue': hue } as React.CSSProperties}
      role={onPick ? 'button' : 'group'} aria-label={label} tabIndex={first || onPick ? 0 : -1}
      onClick={onPick}
      onKeyDown={onPick && ((e) => {
        if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return
        e.preventDefault()
        onPick()
      })}
    >
      {children}
    </div>
  )
}

export type WireSpec = { a: string; b: string; hue: string; id?: string; port?: Port; narrow?: Port; /** Bright, with light running along it. */ live?: boolean }
export const wireId = (w: Pick<WireSpec, 'a' | 'b' | 'id'>) => w.id ?? `${w.a}-${w.b}`

export function Wires({ of }: { of: WireSpec[] }) {
  return <svg className="wires" aria-hidden>{of.map((w) => <Wire key={wireId(w)} {...w} id={wireId(w)} />)}</svg>
}

function Wire({ id, a, b, hue, port = 'side', narrow = 'tree', live }: WireSpec & { id: string }) {
  const stage = use(StageContext)!
  const ref = useCallback((g: SVGGElement | null) => (g ? stage.wire(id, a, b, g, port, narrow) : undefined), [stage, id, a, b, port, narrow])
  return (
    <g ref={ref} className="wire" data-live={live ? '' : undefined} style={{ '--hue': hue } as React.CSSProperties}>
      <path className="line" pathLength={1} />
      <path className="stream" />
      <path className="spark" pathLength={1} />
      <g><rect x="-4.5" y="-8" width="9" height="16" rx="4.5" /></g>
      <g><rect x="-4.5" y="-8" width="9" height="16" rx="4.5" /></g>
    </g>
  )
}

/** A cursor with a name on it. The stage moves it. */
export function Hand({ id, name, kind, on, press }: { id: string; name: string; kind: 'person' | 'ai'; on: boolean; press: boolean }) {
  const stage = use(StageContext)!
  const ref = useCallback((el: HTMLDivElement | null) => (el ? stage.hand(id, el) : undefined), [stage, id])
  return (
    <div ref={ref} className="hand" data-on={on ? '' : undefined} data-press={press ? '' : undefined} aria-hidden>
      <span>
        <svg width="22" height="24" viewBox="0 0 22 24" className="drop-shadow-[0_2px_3px_rgb(0_0_0/.25)]">
          <path d="M3.4 2.3 18 9.1c1 .5.9 1.9-.1 2.2l-5.6 1.7c-.4.1-.7.4-.9.8l-2.3 5.4c-.4 1-1.9.9-2.2-.1L2 3.6c-.2-.9.6-1.7 1.4-1.3Z" fill={kind === 'ai' ? 'var(--ai)' : 'var(--person)'} stroke="var(--node)" strokeWidth="1.6" />
        </svg>
        <b className={cn('absolute top-5 left-4 flex h-6 items-center overflow-hidden rounded-full px-2.5 text-[.78125rem] font-[600] whitespace-nowrap text-on', kind === 'ai' ? 'bg-ai' : 'bg-person')}>
          <span key={name} className="swap">{name}</span>
        </b>
      </span>
    </div>
  )
}

/** Shows up once something has been moved. */
export function Tidy({ stage, className }: { stage: Stage; className?: string }) {
  const moved = useSyncExternalStore(stage.subscribe, stage.isMoved, () => false)
  if (!moved) return null
  return (
    <div className={cn('pointer-events-auto absolute z-20 max-wide:hidden', className)}>
      <Button onClick={() => stage.tidy()} className="enter h-11 rounded-xl px-5 text-[.9375rem]"><Sparkles />Tidy up</Button>
    </div>
  )
}
