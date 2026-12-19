import { ViewTransition } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Entry } from '@/content/pages'
import { Picture } from '@/components/scenes/scenes'
import { cn } from '@/lib/cn'
import { day } from '@/lib/day'

/** Things to read or look at, each with its own small moving picture. The two newest are the largest. */
export function Shelf({ of, level = 2, className }: { of: Entry[]; level?: 2 | 3; className?: string }) {
  const Heading = `h${level}` as const
  return (
    <ul className={cn('grid gap-5 md:grid-cols-2 wide:grid-cols-6', className)}>
      {of.map((e, i) => {
        const body = (
          <>
            {e.scene && <ViewTransition name={`scene${e.to?.replaceAll('/', '-')}`} share="morph" default="none"><div className="pt-1.5"><Picture of={e.scene} /></div></ViewTransition>}
            <div className="flex flex-1 flex-col px-5 pt-3 pb-5">
              <p className="text-[.875rem] font-[560] text-muted-foreground">{e.by}</p>
              <Heading className="mt-1 text-[1.375rem] leading-[1.2] font-[660] tracking-[-.022em] text-balance">{e.to ? <Link href={e.to} transitionTypes={['nav-forward']} className="after:absolute after:inset-0 after:rounded-[inherit]">{e.title}</Link> : e.title}</Heading>
              <p className="mt-2 text-[1rem] leading-[1.5] text-pretty text-muted-foreground">{e.text}</p>
              <p className="mt-auto flex items-center justify-between gap-3 pt-4 text-[.875rem] font-[560] text-muted-foreground">
                {e.date ? <span><time dateTime={e.date}>{day(e.date)}</time>, {e.minutes} min read</span> : <span />}
                <span className="flex items-center gap-1.5 text-foreground" aria-hidden>Read<ArrowRight className="size-4 transition-transform duration-500 ease-(--spring) group-hover:translate-x-1" /></span>
              </p>
            </div>
          </>
        )
        return <li key={e.title} className={cn('raise lift group relative flex flex-col overflow-hidden rounded-[1.375rem] bg-card has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring', i < 2 ? 'wide:col-span-3' : 'wide:col-span-2')} style={{ '--hue': e.hue } as React.CSSProperties}>{body}</li>
      })}
    </ul>
  )
}
