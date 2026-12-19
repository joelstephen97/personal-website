'use client'
import { useEffect, useState } from 'react'
import { Briefcase, Download, House, Layers, Mail, Route, ShieldCheck, type LucideIcon } from 'lucide-react'
import dynamic from 'next/dynamic'
import { sections, site, type SectionId } from '@/content/site'
import { cn } from '@/lib/cn'
import { useRoom } from '@/lib/live/room'
import { colour } from '@/lib/live/person'
import { Glide } from './glide'
import { ThemeButton } from './theme-button'

const icon: Record<SectionId, LucideIcon> = { top: House, opus: Briefcase, career: Route, scamshield: ShieldCheck, skills: Layers, contact: Mail }

// Nothing in it can show before the live server answers, so it isn't part of the first load.
const Here = dynamic(() => import('@/components/live/here').then((m) => m.Here), { ssr: false })

export function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="wrap flex items-center justify-between gap-4 py-3 wide:py-4">
        <nav aria-label="Sections" className="-ml-3 flex max-md:hidden">
          {sections.slice(1).map((s) => <a key={s.id} href={`#${s.id}`} className="flex h-11 items-center rounded-full px-3 text-[.90625rem] font-[560] text-muted-foreground transition-colors hover:text-foreground">{s.name}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-1"><Here /><ThemeButton className="hover:bg-card" /></div>
      </div>
    </header>
  )
}

/** Appears once the opening has scrolled away, and always shows where you are. */
export function Dock() {
  const [here, setHere] = useState<SectionId>('top')
  const [up, setUp] = useState(false)
  const { guests } = useRoom()
  useEffect(() => {
    const seen = new Map<string, boolean>()
    const io = new IntersectionObserver((all) => {
      for (const e of all) seen.set(e.target.id, e.isIntersecting)
      // The section crossing the middle of the screen is the one being read.
      const now = sections.findLast((s) => seen.get(s.id))
      if (now) setHere(now.id)
    }, { rootMargin: '-50% 0px -49% 0px' })
    for (const s of sections) io.observe(document.getElementById(s.id)!)
    const start = new IntersectionObserver(([e]) => setUp(!e!.isIntersecting), { rootMargin: '0px 0px -55% 0px' })
    start.observe(document.querySelector('h1')!)
    return () => {
      io.disconnect()
      start.disconnect()
    }
  }, [])
  return (
    <nav
      aria-label="Where you are" inert={!up}
      className={cn('dock fixed inset-x-0 bottom-3 z-50 flex justify-center px-3 transition-[translate,opacity] duration-700 ease-(--spring) wide:inset-x-auto wide:inset-y-0 wide:right-[clamp(.1rem,(max(0px,(100vw-97.5rem)/2)+var(--gutter)-2.75rem)/2,1rem)] wide:items-center wide:px-0', !up && 'translate-y-24 opacity-0 wide:translate-x-20 wide:translate-y-0')}
    >
      <div className="flex items-center gap-0.5 rounded-full bg-card p-1 shadow-(--lift-2) wide:flex-col wide:p-0.5">
        {sections.map((s) => {
          const Icon = icon[s.id], on = here === s.id, there = guests.filter((g) => g.at?.s === s.id)
          return (
            <a key={s.id} href={`#${s.id}`} aria-current={on ? 'location' : undefined} aria-label={there.length ? `${s.name}, ${there.length} here` : s.name} className={cn('group relative flex h-11 items-center justify-center rounded-full px-3 text-[.875rem] font-[600] transition-colors duration-200 wide:size-10 wide:px-0', on ? 'text-background' : 'text-muted-foreground hover:text-foreground')}>
              {on && <Glide id="here" className="absolute inset-0 rounded-full bg-foreground" />}
              <Icon className="relative size-[1.125rem]" aria-hidden />
              <span className={cn('relative ml-1.5 wide:hidden', !on && 'hidden')}>{s.name}</span>
              {there.length > 0 && <span className="absolute top-1 right-1 flex -space-x-1" aria-hidden>{there.slice(0, 3).map((g) => <i key={g.id} className="size-2 rounded-full ring-2 ring-card" style={{ background: colour(g.id) }} />)}</span>}
              <Hint>{s.name}</Hint>
            </a>
          )
        })}
        <span className="bg-border max-wide:mx-1 max-wide:h-5 max-wide:w-px max-sm:hidden wide:my-1 wide:h-px wide:w-5" />
        <a href={site.cv} download aria-label="Download my CV" className="group relative grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground max-sm:hidden wide:size-10"><Download className="size-[1.125rem]" aria-hidden /><Hint>My CV</Hint></a>
        <ThemeButton className="max-sm:hidden wide:size-10" />
      </div>
    </nav>
  )
}

/** A label that slides out beside the rail. */
const Hint = ({ children }: { children: string }) => (
  <span aria-hidden className="lift pointer-events-none absolute right-full mr-2.5 origin-right translate-x-2 scale-90 rounded-full bg-card px-3.5 py-1.5 text-[.84375rem] font-[600] whitespace-nowrap text-foreground opacity-0 transition-[translate,scale,opacity] duration-300 ease-(--spring) group-hover:translate-x-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:scale-100 group-focus-visible:opacity-100 max-wide:hidden">{children}</span>
)
