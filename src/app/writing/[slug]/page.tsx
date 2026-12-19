import type { Metadata } from 'next'
import { Article } from '@/components/page/article'
import { JsonLd } from '@/components/site/json-ld'
import { page, pages } from '@/content/pages'
import { jsonLdFor, metadataFor } from '@/lib/seo'

const AT = '/writing/'
export const dynamicParams = false
export const generateStaticParams = () => pages.filter((p) => p.path.startsWith(AT)).map((p) => ({ slug: p.path.slice(AT.length) }))

type Props = { params: Promise<{ slug: string }> }
const of = async ({ params }: Props) => page(AT + (await params).slug)!

export const generateMetadata = async (props: Props): Promise<Metadata> => metadataFor(await of(props))

export default async function Post(props: Props) {
  const p = await of(props)
  return <><Article page={p} /><JsonLd data={jsonLdFor(p)} /></>
}
