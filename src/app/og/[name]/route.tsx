import { pages } from '@/content/pages'
import { share } from '@/lib/og'
import { pictures, shapes } from '@/lib/seo'
import { site } from '@/content/site'

/** One share picture per page, drawn when the site is built. */
export const dynamic = 'force-static'
export const dynamicParams = false
const file = (path: string) => path.slice('/og/'.length)
export const generateStaticParams = () => pages.flatMap((p) => pictures(p).map((x) => ({ name: file(x) })))

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const p = pages.find((x) => pictures(x).some((y) => file(y) === name))!
  const shape = Object.entries(shapes).find(([s]) => name.endsWith(`-${s}.png`))
  return share({ height: shape?.[1], lines: p.share, big: 66, text: `${site.name}, ${site.role}`, hue: p.hue, cards: p.cards.slice(0, 4).map((c) => ({ title: c.title, by: c.by, hue: p.hue })) })
}
