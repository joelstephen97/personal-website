import type { Metadata } from 'next'
import { Article } from '@/components/page/article'
import { PageTop } from '@/components/page/page-top'
import { JsonLd } from '@/components/site/json-ld'
import { page, pages } from '@/content/pages'
import { jsonLdFor, metadataFor } from '@/lib/seo'

/** Pages with a route of their own, because they bring scripts that the others don't need. */
const OWN = ['/experience', '/scamshield', '/abu-dhabi', '/work/canvases/try', '/work/canvases/react-flow']

/** Only the pages in the list exist. Every other address is a real 404. */
export const dynamicParams = false
export const generateStaticParams = () => pages.filter((p) => !OWN.includes(p.path) && !p.path.startsWith('/writing/')).map((p) => ({ slug: p.path.slice(1).split('/') }))

type Props = { params: Promise<{ slug: string[] }> }
const of = async ({ params }: Props) => page(`/${(await params).slug.join('/')}`)!

export const generateMetadata = async (props: Props): Promise<Metadata> => metadataFor(await of(props))

export default async function Page(props: Props) {
  const p = await of(props)
  return <><Article page={p} top={<PageTop page={p} />} /><JsonLd data={jsonLdFor(p)} /></>
}
