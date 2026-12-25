'use client'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import { CornerDownLeft, Search } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { first, places } from '@/content/finder'
import { cn } from '@/lib/cn'
import { search, type Place } from '@/lib/find'

/** Quick search: every page, skill and part of a page, two or three keys away. */
export function Find({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter(), id = useId()
  const [text, setText] = useState('')
  const [at, setAt] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  const groups = useMemo(() => (text.trim() ? search(places, text) : [{ kind: 'Good places to start', places: first }]), [text])
  const flat = groups.flatMap((g) => g.places as Place[])
  const now = flat[Math.min(at, flat.length - 1)]

  useEffect(() => {
    if (open) return
    setText('')
    setAt(0)
  }, [open])
  // Chrome answers with a promise here. React would take anything returned for a clean-up and call it.
  useEffect(() => void list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }), [at, text])

  const go = (p: Place) => {
    onOpenChange(false)
    if (p.to.startsWith('/') && !p.to.endsWith('.pdf')) return router.push(p.to, { transitionTypes: ['nav-side'] })
    // A real link, so the browser downloads, opens mail or leaves the way it always does, and it is counted like the others.
    const a = Object.assign(document.createElement('a'), { href: p.to })
    if (p.to.endsWith('.pdf')) a.download = ''
    document.body.append(a)
    a.click()
    a.remove()
  }
  const key = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing || !flat.length) return
    const n = flat.length, to = { ArrowDown: (at + 1) % n, ArrowUp: (at - 1 + n) % n }[e.key]
    if (to !== undefined) {
      e.preventDefault()
      setAt(to)
    } else if (e.key === 'Enter' && now) {
      e.preventDefault()
      go(now)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="veil fixed inset-0 z-[90] bg-[color-mix(in_oklab,var(--bg)_66%,transparent)] backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="palette fixed inset-x-3 top-3 z-[91] mx-auto flex max-h-[min(36rem,calc(100dvh-1.5rem))] max-w-xl flex-col overflow-hidden rounded-3xl bg-card shadow-(--lift-2) outline-none sm:top-[12vh]">
          <Dialog.Title className="sr-only">Search the site</Dialog.Title>
          <label className="flex h-15 shrink-0 items-center gap-3 border-b px-5">
            <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <span className="sr-only">Search projects, skills and articles</span>
            <input
              value={text} onChange={(e) => { setText(e.target.value); setAt(0) }} onKeyDown={key} autoFocus autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" placeholder="Projects, skills, jobs, articles"
              role="combobox" aria-expanded={flat.length > 0} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={now ? `${id}-${flat.indexOf(now)}` : undefined}
              className="h-full min-w-0 flex-1 bg-transparent text-lg font-medium outline-none placeholder:text-muted-foreground"
            />
            <Dialog.Close className="-mr-2 flex h-11 items-center rounded-lg px-2 text-sm font-semibold text-muted-foreground hover:text-foreground">Close</Dialog.Close>
          </label>
          <div ref={list} id={`${id}-list`} role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
            {groups.map((g) => (
              <div key={g.kind} role="group" aria-label={g.kind} className="pb-1">
                <p className="px-3 pt-2 pb-1 text-sm font-medium text-muted-foreground" aria-hidden>{g.kind}</p>
                {g.places.map((p) => {
                  const i = flat.indexOf(p), on = p === now
                  return (
                    // The field keeps the focus, so the keys work in one place. A click does the same as Enter.
                    <div key={`${p.to}${p.name}`} id={`${id}-${i}`} role="option" aria-selected={on} onPointerMove={() => at !== i && setAt(i)} onClick={() => go(p)} className={cn('flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-1.5', on && 'bg-accent')}>
                      <i className="size-2 shrink-0 rounded-full" style={{ background: p.hue ?? 'var(--person)' }} aria-hidden />
                      <span className="min-w-0 flex-1"><span className="block truncate text-base leading-snug font-semibold">{p.name}</span><span className="block truncate text-sm leading-snug text-muted-foreground">{p.by}</span></span>
                      {on && <CornerDownLeft className="size-4 shrink-0 text-muted-foreground max-sm:hidden" aria-hidden />}
                    </div>
                  )
                })}
              </div>
            ))}
            {!flat.length && <p className="px-3 py-8 text-center text-base text-muted-foreground" role="status">Nothing here matches “{text.trim()}”. Try a tool, such as React, or a project.</p>}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
