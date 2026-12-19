'use client'
import type { PointerEvent, ReactNode } from 'react'
import Link from 'next/link'
import { ArrowUpRight, type LucideIcon } from 'lucide-react'
import { Beam } from '@/components/brand/late-beam'
import { cn } from '@/lib/cn'


export type Status = 'idle' | 'running' | 'waiting' | 'done'
type CardProps = {
  title: string
  by: string
  icon: LucideIcon
  hue?: string
  status?: Status
  /** Shown instead of `by` while the card is busy. */
  doing?: string
  /** Lets a long title run onto a second line. */
  wrap?: boolean
  /** A light runs round the edge while the card is busy. */
  beam?: boolean
  className?: string
  /** Heading level, to keep the page outline in order. 0 for a card that only illustrates. */
  level?: 0 | 2 | 3
  children?: ReactNode
  /** The page this card opens. The whole card is the link, and it can still be dragged. */
  to?: string
}

/** The edge of the card catches light where the pointer is. */
const shine = (e: PointerEvent<HTMLElement>) => {
  const el = e.currentTarget, r = el.getBoundingClientRect()
  el.style.setProperty('--px', `${((e.clientX - r.left) / r.width) * 100}%`)
  el.style.setProperty('--py', `${((e.clientY - r.top) / r.height) * 100}%`)
}

export function Card({ title, by, icon: Icon, hue = 'var(--ink-2)', status = 'idle', doing, wrap, beam, className, level = 3, to, children }: CardProps) {
  const Heading = level ? (`h${level}` as const) : 'p'
  const busy = status === 'running' || status === 'waiting'
  const line = busy ? (doing ?? by) : by
  return (
    <article className={cn('card', className)} style={{ '--hue': hue } as React.CSSProperties} onPointerMove={shine}>
      <span className="glow" />
      <header className="flex items-center gap-2.5 px-3 pt-2.5 pb-2">
        <Icon className="mt-px size-[1.125rem] shrink-0 self-start text-(--hue) transition-colors duration-300" strokeWidth={2.1} aria-hidden />
        <div className="min-w-0 flex-1">
          <Heading className={cn('text-[.90625rem] leading-[1.1875rem] font-[640] tracking-[-.012em]', !wrap && 'truncate')}>{to ? <Link href={to} data-cover draggable={false} transitionTypes={['nav-forward']} className="after:absolute after:inset-0 after:z-[1] after:rounded-[inherit]">{title}</Link> : title}</Heading>
          {line && (
            <p className="h-[1.0625rem] overflow-hidden text-[.78125rem] leading-[1.0625rem] text-muted-foreground">
              <span key={line} className="swap block truncate">{line}</span>
            </p>
          )}
        </div>
        {to && status === 'idle' && <ArrowUpRight className="size-4 shrink-0 self-start text-faint" aria-hidden />}
        <Mark status={status} />
      </header>
      {children}
      {beam && busy && <Beam hue={hue} />}
    </article>
  )
}

function Mark({ status }: { status: Status }) {
  return (
    <span className={cn('grid h-6 shrink-0 place-items-center transition-[width,margin] duration-500 ease-(--spring)', status === 'idle' ? '-ml-2.5 w-0' : 'w-6')} aria-hidden>
      {status === 'running' && (
        <svg viewBox="0 0 20 20" className="size-5 animate-spin [animation-duration:.8s]" fill="none" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="10" cy="10" r="7.5" stroke="var(--line-2)" /><path d="M10 2.5a7.5 7.5 0 0 1 7.5 7.5" stroke="var(--hue)" />
        </svg>
      )}
      {status === 'waiting' && <span className="relative block size-2.5 rounded-full bg-(--hue)"><span className="now absolute inset-0 rounded-full" /></span>}
      {status === 'done' && (
        <span className="grid size-5 place-items-center rounded-full bg-(--hue) text-card [animation:pip_.5s_var(--bouncy)]">
          <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.6 6.4 5 8.7l4.4-5" /></svg>
        </span>
      )}
    </span>
  )
}

export const Note = ({ children }: { children: ReactNode }) => <p className="px-3 pb-3 text-[.84375rem] leading-[1.21875rem] text-muted-foreground">{children}</p>
export const Tags = ({ list, className }: { list: string[]; className?: string }) => (
  <ul className={cn('flex flex-wrap gap-1.5 px-3 pb-3', className)}>{list.map((t) => <li key={t} className="tag">{t}</li>)}</ul>
)
