import type { Metadata } from 'next'
import { Article } from '@/components/page/article'
import { JsonLd } from '@/components/site/json-ld'
import { page, pages } from '@/content/pages'
import { jsonLdFor, metadataFor } from '@/lib/seo'

/** Only the pages in the list exist. Every other address is a real 404. */
export const dynamicParams = false
export const generateStaticParams = () => pages.map((p) => ({ slug: p.path.slice(1).split('/') }))

type Props = { params: Promise<{ slug: string[] }> }
const of = async ({ params }: Props) => page(`/${(await params).slug.join('/')}`)!

export const generateMetadata = async (props: Props): Promise<Metadata> => metadataFor(await of(props))

export default async function Page(props: Props) {
  const p = await of(props)
  return <><Article page={p} /><JsonLd data={jsonLdFor(p)} /></>
}
