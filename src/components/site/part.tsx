import type { CSSProperties, ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { hueOf, inside, nameOf, type Path } from '@/content/tree'
import { button } from '@/components/ui/button'
import { Lead, Title, Top } from './text'

/** The start of a part of the site on the home page: its name from the menu, the way to all of it, and every page inside it. */
export function Part({ of: p, all, more, children }: { of: Path; all: string; more?: ReactNode; children: ReactNode }) {
  return (
    <div className="pb-5 wide:pb-7">
      <Top side={<Link href={p} transitionTypes={['nav-forward']} className={button()}>{all}<ArrowRight aria-hidden /></Link>}>
        <Title className="text-[2.75rem] wide:text-[3.75rem]">{nameOf(p)}</Title>
        <Lead className="wide:max-w-[46rem]">{children}</Lead>
      </Top>
      <ul aria-label={`Pages in ${nameOf(p)}`} className="flex flex-wrap gap-2">
        {inside(p).map((x) => (
          <li key={x}><Link href={x} transitionTypes={['nav-forward']} className={pill} style={{ '--hue': hueOf(x) } as CSSProperties}><i className="size-2.5 rounded-full bg-(--hue)" aria-hidden />{nameOf(x)}</Link></li>
        ))}
        {more && <li>{more}</li>}
      </ul>
    </div>
  )
}
export const pill = 'raise lift flex h-11 items-center gap-2.5 rounded-full bg-card px-4 text-[.9375rem] font-[600]'
