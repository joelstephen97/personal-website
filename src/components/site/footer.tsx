import Link from 'next/link'
import { pages } from '@/content/pages'
import { site } from '@/content/site'
import { cn } from '@/lib/cn'

const under = (hub: string) => pages.filter((p) => p.path.startsWith(`${hub}/`)).map((p) => ({ name: p.name, to: p.path }))
const top = (...paths: string[]) => paths.map((path) => ({ name: pages.find((p) => p.path === path)!.name, to: path }))
const groups: { name: string; links: { name: string; to: string; me?: boolean }[] }[] = [
  { name: 'Start here', links: [{ name: 'Home', to: '/' }, ...top('/experience', '/abu-dhabi')] },
  { name: 'Work', links: [{ name: 'All work', to: '/work' }, ...under('/work'), ...top('/scamshield')] },
  { name: 'Writing', links: [{ name: 'All articles', to: '/writing' }, ...under('/writing')] },
  { name: 'Elsewhere', links: [{ name: 'LinkedIn', to: site.linkedin, me: true }, { name: 'GitHub', to: site.github, me: true }, { name: 'Email', to: `mailto:${site.email}` }, { name: 'CV, as a PDF', to: site.cv }] },
]
const item = 'flex min-h-11 w-fit items-center underline-offset-4 decoration-(--edge) decoration-[1.5px] hover:text-foreground hover:underline wide:min-h-9'

/** Every page, linked from every page, sorted the way the site is. */
export function Footer({ at, className }: { at: string; className?: string }) {
  return (
    <footer className={cn('wrap relative pb-10 text-left text-[.9375rem]', className)}>
      <nav aria-label="All pages" className="grid grid-cols-2 gap-x-6 gap-y-7 border-t pt-7 md:grid-cols-4">
        {groups.map((g) => (
          <div key={g.name}>
            <p className="font-[640]">{g.name}</p>
            <ul className="mt-1.5 font-[540] text-muted-foreground">
              {g.links.map((l) => (
                <li key={l.to}>
                  {l.to === at ? <span aria-current="page" className="flex min-h-11 items-center text-foreground wide:min-h-9">{l.name}</span>
                    : l.to.startsWith('/') && l.to !== site.cv ? <Link href={l.to} transitionTypes={['nav-side']} className={item}>{l.name}</Link>
                      : <a href={l.to} rel={l.me ? 'me' : undefined} className={item}>{l.name}</a>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <p className="mt-7 font-[540] text-muted-foreground">{site.name}, senior frontend engineer in {site.city}</p>
    </footer>
  )
}
