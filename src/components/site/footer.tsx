import Link from 'next/link'
import { site } from '@/content/site'
import { inside, nameOf, parts } from '@/content/tree'
import { cn } from '@/lib/cn'

type Item = { name: string; to: string; me?: boolean }
const groups: { name: string; to?: string; links: Item[] }[] = [
  ...parts.slice(1).map((p) => ({ name: nameOf(p), to: p, links: [...inside(p).flatMap((x) => [x, ...inside(x)]).map((x) => ({ name: nameOf(x), to: x })), ...(p === '/experience' ? [{ name: 'CV, as a PDF', to: site.cv }] : p === '/writing' ? [{ name: 'Feed', to: '/feed.xml' }] : [])] })),
  { name: 'Contact', to: '#contact', links: [{ name: 'Email', to: `mailto:${site.email}` }, { name: 'LinkedIn', to: site.linkedin, me: true }, { name: 'GitHub', to: site.github, me: true }] },
]
const item = 'flex min-h-11 w-fit items-center underline-offset-4 decoration-(--edge) decoration-[1.5px] hover:text-foreground hover:underline wide:min-h-9'

function Go({ of: l, at, className }: { of: Item; at: string; className?: string }) {
  if (l.to === at) return <span aria-current="page" className={cn('flex min-h-11 items-center text-foreground wide:min-h-9', className)}>{l.name}</span>
  if (l.to.startsWith('/') && !l.to.includes('.')) return <Link href={l.to} transitionTypes={['nav-side']} className={cn(item, className)}>{l.name}</Link>
  return <a href={l.to} rel={l.me ? 'me' : undefined} className={cn(item, className)}>{l.name}</a>
}

/** The whole site on every page, laid out the way the menu is. */
export function Footer({ at, className }: { at: string; className?: string }) {
  return (
    <footer className={cn('wrap relative pb-10 text-left text-[.9375rem] max-menu:pb-24', className)}>
      <nav aria-label="All pages" className="grid grid-cols-2 gap-x-6 gap-y-7 border-t pt-7 md:grid-cols-4">
        {groups.map((g) => (
          <div key={g.name}>
            <Go of={{ name: g.name, to: g.to! }} at={at} className="font-[660] text-foreground" />
            <ul className="font-[540] text-muted-foreground">{g.links.map((l) => <li key={l.to}><Go of={l} at={at} /></li>)}</ul>
          </div>
        ))}
      </nav>
      <p className="mt-7 flex flex-wrap items-center gap-x-5 font-[540] text-muted-foreground"><Go of={{ name: 'Home', to: '/' }} at={at} />{site.name}, {site.role}, {site.city}</p>
    </footer>
  )
}
