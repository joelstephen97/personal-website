import Link from 'next/link'
import { pages } from '@/content/pages'
import { site } from '@/content/site'
import { cn } from '@/lib/cn'

const item = 'link flex min-h-11 items-center'

/** Every page, linked from every page. */
export function Footer({ at, className }: { at: string; className?: string }) {
  return (
    <footer className={cn('wrap relative pb-10 text-[.90625rem] font-[560] text-muted-foreground', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-8 border-t pt-4">
        <nav aria-label="All pages">
          <ul className="flex flex-wrap gap-x-5">
            {at !== '/' && <li><Link href="/" className={item}>Home</Link></li>}
            {pages.filter((p) => p.path !== at).map((p) => <li key={p.path}><Link href={p.path} className={item}>{p.name}</Link></li>)}
          </ul>
        </nav>
        <ul className="flex flex-wrap gap-x-5">
          <li><a href={site.linkedin} rel="me" className={item}>LinkedIn</a></li>
          <li><a href={site.github} rel="me" className={item}>GitHub</a></li>
        </ul>
      </div>
      <p className="mt-2">{site.name}, senior frontend engineer in {site.city}</p>
    </footer>
  )
}
