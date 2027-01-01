'use client'
import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ChevronUp } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/cn'

export type Item = { id: string; name: string; note?: string; parts?: { id: string; name: string }[] }

/** What is on this page, and where you are in it. A list beside the text on a wide screen, and a bar at the bottom on a narrow one. */
export function Contents({ of, back }: { of: Item[]; back: { name: string; path: string } }) {
  // Cards can sit side by side, so more than one part may be in front of the reader. The first is the one that counts.
  const [[here, ...also], setHere] = useState<string[]>([of[0]!.id])
  const [up, setUp] = useState(false)
  const bar = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    let asked = location.hash.slice(1)
    const ids = of.flatMap((i) => [i.id, ...(i.parts ?? []).map((p) => p.id)])
    const seen = new Map<string, boolean>()
    // Whatever crosses a line near the top of the screen is what is being read.
    const io = new IntersectionObserver((all) => {
      for (const e of all) seen.set(e.target.id, e.isIntersecting)
      const whole = of.findLast((i) => seen.get(i.id))
      if (!whole) return
      const parts = (whole.parts ?? []).map((p) => p.id).filter((id) => seen.get(id))
      const now = parts.length ? parts : [whole.id]
      setHere(now.includes(asked) ? [asked, ...now.filter((id) => id !== asked)] : now)
    }, { rootMargin: '-16% 0px -83% 0px' })
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    const text = document.getElementById(ids[0]!)?.parentElement
    const reading = new IntersectionObserver(([e]) => setUp(e!.isIntersecting), { rootMargin: '0px 0px -30% 0px' })
    if (text) reading.observe(text)
    const close = (e: Event) => {
      const d = bar.current
      if (d?.open && (e instanceof KeyboardEvent ? e.key === 'Escape' : !d.contains(e.target as globalThis.Node))) d.open = false
    }
    const ask = () => (asked = location.hash.slice(1))
    addEventListener('hashchange', ask)
    addEventListener('pointerdown', close)
    addEventListener('keydown', close)
    return () => {
      io.disconnect()
      reading.disconnect()
      removeEventListener('hashchange', ask)
      removeEventListener('pointerdown', close)
      removeEventListener('keydown', close)
    }
  }, [of])

  const shut = () => {
    if (bar.current) bar.current.open = false
  }
  const whole = of.find((i) => i.id === here), inside = of.find((i) => i.parts?.some((p) => p.id === here))
  const name = whole?.name ?? inside?.parts?.find((p) => p.id === here)?.name
  const links = (
    <ol className="threads">
      {of.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} onClick={() => { setHere([i.id]); shut() }} aria-current={here === i.id ? 'location' : undefined} data-in={i === inside ? '' : undefined} className="plug flex min-h-9 items-center justify-between gap-3 py-1 text-[.9375rem] leading-[1.25] font-[600] max-wide:min-h-11">
            <span>{i.name}</span>{i.note && <span className="shrink-0 text-[.8125rem] font-[520] text-muted-foreground">{i.note}</span>}
          </a>
          {i.parts && <ol>{i.parts.map((p) => <li key={p.id}><a href={`#${p.id}`} onClick={() => { setHere([p.id]); shut() }} aria-current={here === p.id ? 'location' : undefined} data-in={also.includes(p.id) ? '' : undefined} className="plug sub flex min-h-7.5 items-center text-[.875rem] font-[540] max-wide:min-h-11">{p.name}</a></li>)}</ol>}
        </li>
      ))}
    </ol>
  )

  return (
    <>
      <nav aria-label="On this page" className="rail max-wide:hidden">
        <div className="sticky top-20 max-h-[calc(100svh-6rem)] overflow-y-auto overscroll-contain pr-2 pb-2 [scrollbar-color:var(--line-2)_transparent] [scrollbar-width:thin]">
          <p className="mb-2 pl-6 text-[.875rem] font-[560] text-muted-foreground">On this page</p>
          {links}
          <a href="#main" className="mt-3 ml-6 inline-flex min-h-9 items-center gap-1.5 text-[.875rem] font-[560] text-muted-foreground transition-colors hover:text-foreground"><ArrowUp className="size-4" aria-hidden />Back to the top</a>
        </div>
      </nav>
      <nav aria-label="On this page" inert={!up} className={cn('rail reader fixed inset-x-3 z-[44] mx-auto max-w-md wide:hidden', !up && 'translate-y-24 opacity-0')}>
        <details ref={bar} className="sheet rounded-[1.625rem] bg-card shadow-(--lift-2)">
          <summary className="flex min-h-13 items-center gap-3 px-5 py-1.5">
            <span className="min-w-0 flex-1">
              <span className="block text-[.8125rem] leading-4 text-muted-foreground">{inside?.name ?? 'On this page'}</span>
              <span key={here} className="swap block truncate text-[.9375rem] leading-5 font-[640]">{name}</span>
            </span>
            <ChevronUp className="chevron size-5 shrink-0 text-muted-foreground transition-[rotate] duration-300" aria-hidden />
          </summary>
          <div className="max-h-[62svh] overflow-y-auto overscroll-contain px-5 pb-3">
            {links}
            <div className="mt-2 flex justify-between border-t pt-1 text-[.9375rem] font-[600]">
              <Link href={back.path} transitionTypes={['nav-back']} className="link flex min-h-11 items-center">{back.name}</Link>
              <a href="#main" onClick={shut} className="link flex min-h-11 items-center">Back to the top</a>
            </div>
          </div>
        </details>
      </nav>
    </>
  )
}
