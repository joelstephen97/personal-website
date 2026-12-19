import Link from 'next/link'
import { pieces } from '@/lib/rich'

/** A paragraph that may hold links. Only addresses on this site go through the router. */
export const Rich = ({ text }: { text: string }) => pieces(text).map(({ text: t, href }, i) => (
  !href ? t : href.startsWith('/') && !href.includes('#') ? <Link key={i} href={href} className="link font-[600] text-foreground">{t}</Link> : <a key={i} href={href} className="link font-[600] text-foreground">{t}</a>
))
