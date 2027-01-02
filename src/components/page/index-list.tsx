import Link from 'next/link'
import type { Entry } from '@/content/pages'
import { day } from '@/lib/day'

/** Articles as a list to read down: when, what, and why it might be worth the minutes. */
export function IndexList({ of, level = 2, className = '' }: { of: Entry[]; level?: 2 | 3; className?: string }) {
  const Heading = `h${level}` as const
  return (
    <ul className={`border-t ${className}`}>
      {of.map((e) => (
        <li key={e.title} className="group relative grid gap-x-10 gap-y-1.5 border-b py-6 has-[a:focus-visible]:rounded-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-6 has-[a:focus-visible]:outline-ring wide:grid-cols-[13rem_minmax(0,1fr)]">
          <p className="text-base text-muted-foreground wide:pt-0.5">{e.date && <time dateTime={e.date}>{day(e.date)}</time>}<span className="wide:block"><span className="wide:hidden">, </span>{e.minutes} min read</span></p>
          <div className="max-w-2xl">
            <Heading className="text-xl leading-snug font-semibold tracking-tight wide:text-2xl"><Link href={e.to!} transitionTypes={['nav-forward']} className="outline-none after:absolute after:inset-0"><span className="decoration-2 underline-offset-4 group-hover:underline">{e.title}</span></Link></Heading>
            <p className="mt-1.5 text-base leading-relaxed text-pretty text-muted-foreground">{e.text}</p>
            <p className="mt-2 text-sm font-medium text-muted-foreground">{e.by}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
