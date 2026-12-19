import Link from 'next/link'
import { pieces } from '@/lib/rich'

/** A paragraph that may hold links. Only addresses on this site go through the router. */
export const Rich = ({ text }: { text: string }) => pieces(text).map(({ text: t, href, code }, i) => (
  code ? <code key={i} className="rounded-md bg-(--plate) px-1.5 py-0.5 font-mono text-[.88em] text-foreground shadow-[inset_0_0_0_1px_var(--hair)]">{t}</code> : !href ? t : href.startsWith('/') && !href.includes('#') ? <Link key={i} href={href} className="link font-[600] text-foreground">{t}</Link> : <a key={i} href={href} className="link font-[600] text-foreground">{t}</a>
))
