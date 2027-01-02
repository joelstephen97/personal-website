'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { lines, play } from '@/content/menu'
import { hueOf, inside, nameOf } from '@/content/tree'
import { cn } from '@/lib/cn'

/** Work, with every project one step away. A mouse opens it by resting on it. Keys and fingers use the arrow, and the word itself still leads to the page. */
export function WorkMenu({ at, children }: { at: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null)
  const timer = useRef(0)
  const soon = (to: boolean, ms: number) => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(to), ms)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => setOpen(false), [at])
  useEffect(() => {
    if (!open) return
    const quit = new AbortController(), { signal } = quit
    addEventListener('pointerdown', (e) => !box.current?.contains(e.target as Node) && setOpen(false), { signal })
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return
      if (box.current?.contains(document.activeElement)) button.current?.focus()
      setOpen(false)
    }, { signal })
    return () => quit.abort()
  }, [open])
  return (
    <div
      ref={box} className="relative flex items-center"
      onPointerEnter={(e) => e.pointerType === 'mouse' && soon(true, 90)} onPointerLeave={(e) => e.pointerType === 'mouse' && soon(false, 180)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && e.relatedTarget && setOpen(false)}
    >
      {children}
      <button ref={button} type="button" aria-expanded={open} aria-controls="work-menu" aria-label="Show all projects" onClick={() => { clearTimeout(timer.current); setOpen(!open) }} className="grid h-11 w-7 place-items-center rounded-full text-muted-foreground hover:text-foreground">
        <ChevronDown className={cn('size-4 transition-[rotate] duration-300 ease-(--spring)', open && 'rotate-180')} aria-hidden />
      </button>
      <div id="work-menu" hidden={!open} className="drop absolute top-full left-1/2 w-100 -translate-x-1/2 pt-2">
        <ul className="rounded-3xl bg-card p-2 shadow-(--lift-2)">
          {inside('/work').map((p) => (
            <li key={p}>
              <Link href={p} transitionTypes={['nav-forward']} onClick={() => setOpen(false)} aria-current={at === p ? 'page' : undefined} className="group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 transition-colors hover:bg-accent aria-[current=page]:bg-accent">
                <i className="h-8 w-1.5 shrink-0 rounded-full transition-[height] duration-300 ease-(--spring) group-hover:h-10" style={{ background: hueOf(p) }} aria-hidden />
                <span className="min-w-0 flex-1"><span className="block text-base leading-snug font-semibold">{nameOf(p)}</span><span className="block text-sm leading-snug text-muted-foreground">{lines[p as keyof typeof lines]}</span></span>
                <ArrowRight className="size-4 shrink-0 -translate-x-1 text-muted-foreground opacity-0 transition-[translate,opacity] duration-300 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
              </Link>
            </li>
          ))}
          {play.map((p, i) => <li key={p.to} className={i ? undefined : 'mt-1 border-t pt-1'}><Link href={p.to} transitionTypes={['nav-forward']} onClick={() => setOpen(false)} aria-current={at === p.to ? 'page' : undefined} className="flex min-h-11 items-center justify-between rounded-2xl px-3.5 text-base font-semibold transition-colors hover:bg-accent aria-[current=page]:bg-accent">{p.name}<ArrowRight className="size-4 text-muted-foreground" aria-hidden /></Link></li>)}
        </ul>
      </div>
    </div>
  )
}
