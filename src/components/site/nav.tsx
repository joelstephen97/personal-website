'use client'
import { useEffect, useState } from 'react'
import { Briefcase, Download, House, Layers, Mail, PenLine, Route, ShieldCheck, type LucideIcon } from 'lucide-react'
import { sections, site, type SectionId } from '@/content/site'
import { cn } from '@/lib/cn'
import { stirred } from '@/lib/stirred'
import { useRoom } from '@/lib/live/room'
import { colour } from '@/lib/live/person'
import { Glide } from './glide'
import { ThemeButton } from './theme-button'

const icon: Record<SectionId, LucideIcon> = { top: House, opus: Briefcase, career: Route, writing: PenLine, scamshield: ShieldCheck, skills: Layers, contact: Mail }

/** The sections of this page. It is always there and always shows where you are. When someone arrives its names slide out for a moment, so nobody has to guess what the icons mean. */
export function Dock() {
  const [here, setHere] = useState<SectionId>('top')
  const [names, setNames] = useState(false)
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
    let times: ReturnType<typeof setTimeout>[] = [], alive = true
    void stirred().then(() => {
      if (alive) times = [setTimeout(() => setNames(true), 500), setTimeout(() => setNames(false), 4200)]
    })
    return () => {
      io.disconnect()
      alive = false
      times.forEach(clearTimeout)
    }
  }, [])
  return (
    <nav
      aria-label="On this page" data-names={names ? '' : undefined}
      className="dock enter group/dock fixed inset-x-0 bottom-3 z-50 flex justify-center px-3 [--d:.5s] max-wide:pointer-events-none wide:inset-x-auto wide:inset-y-0 wide:right-[clamp(.1rem,(max(0px,(100vw-97.5rem)/2)+var(--gutter)-2.75rem)/2,1rem)] wide:items-center wide:px-0"
    >
      <div className="pointer-events-auto flex items-center gap-0.5 rounded-full bg-card p-1 shadow-(--lift-2) wide:flex-col wide:p-0.5">
        {sections.map((s, i) => {
          const Icon = icon[s.id], on = here === s.id, there = guests.filter((g) => g.at?.s === s.id)
          return (
            <a key={s.id} href={`#${s.id}`} aria-current={on ? 'location' : undefined} aria-label={there.length ? `${s.name}, ${there.length} here` : s.name} className={cn('group relative flex h-11 items-center justify-center rounded-full px-[min(.75rem,2.6vw)] text-[.875rem] font-[600] transition-colors duration-200 wide:size-10 wide:px-0', on ? 'text-background' : 'text-muted-foreground hover:text-foreground')}>
              {on && <Glide id="here" className="absolute inset-0 rounded-full bg-foreground" />}
              <Icon className="relative size-[1.125rem]" aria-hidden />
              <span className={cn('relative ml-1.5 wide:hidden', !on && 'hidden')}>{s.name}</span>
              {there.length > 0 && <span className="absolute top-1 right-1 flex -space-x-1" aria-hidden>{there.slice(0, 3).map((g) => <i key={g.id} className="size-2 rounded-full ring-2 ring-card" style={{ background: colour(g.id) }} />)}</span>}
              <Hint i={i}>{s.name}</Hint>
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
const Hint = ({ children, i = 0 }: { children: string; i?: number }) => (
  <span aria-hidden style={{ '--i': i } as React.CSSProperties} className="hint lift pointer-events-none absolute right-full mr-2.5 origin-right translate-x-2 scale-90 rounded-full bg-card px-3.5 py-1.5 text-[.84375rem] font-[600] whitespace-nowrap text-foreground opacity-0 transition-[translate,scale,opacity] duration-300 ease-(--spring) group-hover:translate-x-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:scale-100 group-focus-visible:opacity-100 max-wide:hidden">{children}</span>
)
