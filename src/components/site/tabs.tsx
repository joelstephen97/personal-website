import Link from 'next/link'
import { BriefcaseBusiness, House, Layers, Mail, PenLine, type LucideIcon } from 'lucide-react'
import { nameOf, partOf, parts } from '@/content/tree'
import { cn } from '@/lib/cn'
import { Glide } from './glide'

const icon: Record<(typeof parts)[number], LucideIcon> = { '/': House, '/work': Layers, '/experience': BriefcaseBusiness, '/writing': PenLine }
const tab = 'relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-semibold transition-colors'

/** The menu on a phone or a small tablet, where a thumb can reach it. It steps aside with the header while someone reads down. */
export function Tabs({ at }: { at: string }) {
  return (
    <nav aria-label="Main" className="tabs fixed inset-x-0 bottom-0 z-[45] border-t bg-[color-mix(in_oklab,var(--bg)_90%,transparent)] px-2 pt-1 pb-[max(.25rem,env(safe-area-inset-bottom))] backdrop-blur-xl menu:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {parts.map((p) => {
          const Icon = icon[p], lit = partOf(at) === p
          return (
            <li key={p}>
              <Link href={p} transitionTypes={['nav-side']} aria-current={at === p ? 'page' : lit ? 'true' : undefined} className={cn(tab, lit ? 'text-foreground' : 'text-muted-foreground active:text-foreground')}>
                {lit && <Glide id="tabs" className="absolute inset-x-1 inset-y-0.5 rounded-2xl bg-[color-mix(in_oklab,var(--ink)_9%,transparent)]" />}
                <Icon className="relative size-5.5" aria-hidden /><span className="relative">{nameOf(p)}</span>
              </Link>
            </li>
          )
        })}
        <li><a href="#contact" className={cn(tab, 'text-muted-foreground active:text-foreground')}><Mail className="size-5.5" aria-hidden />Contact</a></li>
      </ul>
    </nav>
  )
}
