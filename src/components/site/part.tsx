import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { nameOf, type Path } from '@/content/tree'
import { button } from '@/components/ui/button'
import { Lead, Title, Top } from './text'

/** The start of a part of the site on the home page: its name from the menu, and the way to all of it. */
export function Part({ of: p, all, children }: { of: Path; all: string; children: ReactNode }) {
  return (
    <Top side={<Link href={p} transitionTypes={['nav-forward']} className={button()}>{all}<ArrowRight aria-hidden /></Link>}>
      <Title className="text-[2.75rem] wide:text-[3.75rem]">{nameOf(p)}</Title>
      <Lead className="wide:max-w-[46rem]">{children}</Lead>
    </Top>
  )
}
