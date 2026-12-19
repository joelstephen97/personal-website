import type { Metadata } from 'next'
import { Article } from '@/components/page/article'
import { Place } from '@/components/place/place'
import { Dots } from '@/components/site/dots'
import { Contact } from '@/components/site/contact'
import { Footer } from '@/components/site/footer'
import { Steps } from '@/components/site/steps'
import { Turn } from '@/components/site/turn'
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
  return (
    <>
      {p.path === '/abu-dhabi' ? (
        <div className="page">
          <Dots />
          <Turn><div><main id="main" tabIndex={-1}><Place /><div className="wrap"><Steps at={p.path} /></div></main><Contact /><Footer at={p.path} /></div></Turn>
        </div>
      ) : <Article page={p} />}
      <JsonLd data={jsonLdFor(p)} />
    </>
  )
}
