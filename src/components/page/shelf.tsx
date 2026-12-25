import { ViewTransition } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Entry } from '@/content/pages'
import { Picture } from '@/components/scenes/scenes'
import { cn } from '@/lib/cn'
import { day } from '@/lib/day'

/** Six columns, filled to the end of every row: the first two are wide, and so are the last two when one would be left over. */
const span = (i: number, n: number) => (n % 3 && (i < 2 || (n % 3 === 1 && i >= n - 2)) ? 'wide:col-span-3' : 'wide:col-span-2')

/** Things to read or look at, each with its own small moving picture. */
export function Shelf({ of, level = 2, brief, className }: { of: Entry[]; level?: 2 | 3; /** Smaller: a row each on a phone, and side by side in one line on a wide screen. */ brief?: boolean; className?: string }) {
  const Heading = `h${level}` as const
  return (
    <ul className={cn('grid gap-5 md:grid-cols-2', brief ? 'max-md:gap-3' : 'wide:grid-cols-6', brief && of.length > 2 && 'wide:grid-cols-5', className)}>
      {of.map((e, i) => {
        const body = (
          <>
            {e.scene && <ViewTransition name={brief && !e.date ? 'auto' : `scene${e.to?.replaceAll('/', '-')}`} share="morph" default="none"><div className={!brief ? 'pt-1.5' : e.date ? 'w-[38%] shrink-0 self-center pt-1.5 wide:w-[46%]' : 'pt-1.5 max-md:w-[38%] max-md:shrink-0 max-md:self-center'}><Picture of={e.scene} /></div></ViewTransition>}
            <div className={cn('flex min-w-0 flex-1 flex-col px-5 pt-3 pb-5', brief && 'pb-4 max-md:py-3 max-md:pr-4 max-md:pl-2')}>
              <p className="text-[.875rem] font-[560] text-muted-foreground">{e.by}</p>
              <Heading className={cn('mt-1 text-[1.375rem] leading-[1.2] font-[660] tracking-[-.022em] text-balance', brief && 'mt-0.5 text-[1.1875rem] max-md:text-[1.0625rem]')}>{e.to ? <Link href={e.to} transitionTypes={['nav-forward']} className="after:absolute after:inset-0 after:rounded-[inherit]">{e.title}</Link> : e.title}</Heading>
              <p className={cn('mt-2 text-[1rem] leading-[1.5] text-pretty text-muted-foreground', brief && 'mt-1', brief && e.date && 'max-wide:hidden')}>{e.text}</p>
              {(!brief || e.date) && <p className="mt-auto flex items-center justify-between gap-3 pt-4 text-[.875rem] font-[560] text-muted-foreground">
                {e.date ? <span><time dateTime={e.date}>{day(e.date)}</time>, {e.minutes} min read</span> : <span />}
                <span className="flex items-center gap-1.5 text-foreground" aria-hidden>Read<ArrowRight className="size-4 transition-transform duration-500 ease-(--spring) group-hover:translate-x-1" /></span>
              </p>}
            </div>
          </>
        )
        return <li key={e.title} className={cn('raise lift group relative flex overflow-hidden rounded-[1.375rem] bg-card has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring', !brief ? 'flex-col' : !e.date && 'md:flex-col', !brief && span(i, of.length))} style={{ '--hue': e.hue } as React.CSSProperties}>{body}</li>
      })}
    </ul>
  )
}
