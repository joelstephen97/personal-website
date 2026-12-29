import Link from 'next/link'

type Zone = 'web' | 'docs'
const links: { to: string; name: string; zone: Zone }[] = [
  { to: '/', name: 'Home', zone: 'web' },
  { to: '/products', name: 'Products', zone: 'web' },
  { to: '/docs', name: 'Docs', zone: 'docs' },
  { to: '/docs/start', name: 'Getting started', zone: 'docs' },
]

/** The same menu in every zone. Each zone says who it is, and the menu picks the right kind of link. */
export function Nav({ zone }: { zone: Zone }) {
  return (
    <nav>
      {links.map((l) => (l.zone === zone ? <Link key={l.to} href={l.to}>{l.name}</Link> : <a key={l.to} href={l.to}>{l.name}</a>))}
    </nav>
  )
}
