import { ViewTransition } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { play } from '@/content/menu'
import type { Page } from '@/content/pages'
import { inside, type Path } from '@/content/tree'
import { Graph } from './graph'
import { big } from './parts'

/** A page opens with its heading next to a graph of what it covers. The height fits the tallest graph, so nothing moves when the cards are placed. */
export function PageTop({ page: p }: { page: Page }) {
  const deeper = play.filter((x) => inside(p.path).includes(x.to as Path))
  return (
    <header className="wide:grid wide:min-h-[28.625rem] wide:grid-cols-[minmax(0,1fr)_44rem] wide:items-center wide:gap-14">
      <div>
        <h1 className={big}>{p.heading}</h1>
        <p className="mt-5 max-w-[42rem] text-[1.1875rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
        {deeper.length > 0 && <ul className="mt-6 grid justify-items-start gap-2.5">{deeper.map((x) => <li key={x.to}><Link href={x.to} transitionTypes={['nav-forward']} className="raise lift group flex min-h-12 items-center gap-2.5 rounded-full bg-card px-5 text-base font-semibold">{x.name}<ArrowRight className="size-4 shrink-0 transition-transform duration-500 ease-(--spring) group-hover:translate-x-1" aria-hidden /></Link></li>)}</ul>}
      </div>
      <ViewTransition name={`scene${p.path.replaceAll('/', '-')}`} share="morph" default="none"><div className="max-wide:hidden"><Graph root={p.root} cards={p.cards} hue={p.hue} /></div></ViewTransition>
    </header>
  )
}
