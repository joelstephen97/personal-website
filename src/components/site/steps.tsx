import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { page } from '@/content/pages'
import { steps, type Path } from '@/content/tree'

const turn = { up: 'nav-back', side: 'nav-side', down: 'nav-forward' } as const

/** Where this page leads. Pages of one kind always end the same way, so the next step is never a surprise. */
export function Steps({ at }: { at: Path }) {
  const all = steps(at)
  return (
    <nav aria-label="Where to go next" className="mt-16 wide:mt-20">
      <ul className={`grid gap-4 md:grid-cols-2 ${all.length > 2 ? 'wide:grid-cols-3' : ''}`}>
        {all.map((s) => {
          const hue = page(s.to.split('#')[0]!)?.hue, Arrow = s.kind === 'up' ? ArrowLeft : ArrowRight
          return (
            <li key={s.to} className="flex">
              <Link href={s.to} transitionTypes={[turn[s.kind]]} className={`raise lift group flex flex-1 items-center gap-4 rounded-[1.125rem] bg-card px-5 py-4 ${s.kind === 'up' ? '' : 'flex-row-reverse'}`}>
                <Arrow className={`size-5 shrink-0 text-(--hue) transition-transform duration-500 ease-(--spring) ${s.kind === 'up' ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} style={{ '--hue': hue } as React.CSSProperties} aria-hidden />
                <span className="min-w-0 flex-1"><span className="block text-[.9375rem] text-muted-foreground">{s.as} </span><span className="block text-[1.1875rem] leading-[1.3] font-[660] tracking-[-.015em]">{s.name}</span></span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
