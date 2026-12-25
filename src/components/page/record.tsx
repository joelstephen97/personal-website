import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { areas, months, record } from '@/content/record'
import { cn } from '@/lib/cn'

const most = Math.max(...months.map((m) => m.n)), widest = areas[0]!.n
const card = 'rounded-3xl bg-card p-5 shadow-(--lift-1) wide:p-6'

/** Eighteen months of work in two pictures. The bars of the second lead to the work behind them. */
export function Record() {
  return (
    <section id="record" aria-labelledby="record-name" className="mark mt-14">
      <h2 id="record-name" className="wdth text-3xl font-bold tracking-tight text-balance wide:text-4xl">{record.merged.toLocaleString('en')} pull requests in 18 months</h2>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">{record.atWork} of them at Opus and {record.own} on tools of my own. I also reviewed {record.reviewed} that other people wrote. Merged between {record.from} and {record.to}, without release merges and reverts.</p>
      <div className="mt-6 grid gap-5 wide:grid-cols-2">
        <figure className={card}>
          <figcaption className="text-lg font-semibold tracking-tight">Month by month</figcaption>
          <div className="mt-5 flex h-52 gap-0.5 sm:gap-1" aria-hidden>
            {months.map((m, i) => (
              <div key={`${m.year}${m.name}`} className="group relative flex flex-1 items-end">
                <span className="w-full rounded-t-sm bg-person transition-opacity group-hover:opacity-70" style={{ height: `${Math.max(1, (m.n / most) * 86)}%` }} />
                <span className={cn('pointer-events-none absolute top-0 z-10 hidden rounded-lg bg-foreground px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-background group-hover:block', i > months.length / 2 ? 'right-0' : 'left-0')}>{m.name} {m.year}: {m.n}</span>
              </div>
            ))}
          </div>
          <div className="mt-1 flex gap-1 text-sm text-muted-foreground" aria-hidden><span className="flex-7 border-t pt-1.5">2025</span><span className="flex-12 border-t pt-1.5">2026</span></div>
          <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground">September 2026 is the tallest, with 163. Many of those were for my own tools and the configuration portal.</p>
          <details className="mt-2 text-sm">
            <summary className="link flex min-h-11 w-fit cursor-pointer items-center font-semibold">Every month as a number</summary>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-1 pb-1">{months.map((m) => <div key={`${m.year}${m.name}`} className="flex justify-between gap-3"><dt className="text-muted-foreground">{m.name} {m.year}</dt><dd className="font-semibold">{m.n}</dd></div>)}</dl>
          </details>
        </figure>
        <figure className={card}>
          <figcaption className="text-lg font-semibold tracking-tight">What they were for</figcaption>
          <ul className="mt-3 grid">
            {areas.map((a) => {
              const row = (
                <>
                  <span className="flex items-baseline justify-between gap-3 text-base leading-snug">
                    <span className="font-medium">{a.name}</span>
                    <span className="flex items-center gap-1.5 font-semibold">{a.n}{a.to ? <ArrowRight className="size-3.5 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden /> : <span className="w-3.5" />}</span>
                  </span>
                  <span className="mt-1.5 block h-1.5 rounded-full bg-person" style={{ width: `${Math.max(1.5, (a.n / widest) * 100)}%` }} aria-hidden />
                </>
              )
              return <li key={a.name}>{a.to ? <Link href={a.to} transitionTypes={['nav-forward']} className="group -mx-2 block rounded-xl px-2 py-2 transition-colors hover:bg-accent">{row}</Link> : <div className="py-2">{row}</div>}</li>
            })}
          </ul>
        </figure>
      </div>
    </section>
  )
}
