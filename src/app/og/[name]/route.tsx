import { pages } from '@/content/pages'
import { share } from '@/lib/og'
import { picture } from '@/lib/seo'
import { site } from '@/content/site'

/** One share picture per page, drawn when the site is built. */
export const dynamic = 'force-static'
export const dynamicParams = false
const file = (path: string) => path.slice('/og/'.length)
export const generateStaticParams = () => pages.map((p) => ({ name: file(picture(p)) }))

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const p = pages.find((x) => file(picture(x)) === name)!
  return share({ lines: p.share, big: 76, text: `${site.name}, Senior Frontend Engineer`, hue: p.hue, cards: p.cards.slice(0, 4).map((c) => ({ title: c.title, by: c.by, hue: p.hue })) })
}
