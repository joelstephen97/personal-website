import { Place } from '@/components/place/place'
import { Contact } from '@/components/site/contact'
import { Dots } from '@/components/site/dots'
import { Footer } from '@/components/site/footer'
import { JsonLd } from '@/components/site/json-ld'
import { Steps } from '@/components/site/steps'
import { Turn } from '@/components/site/turn'
import { page } from '@/content/pages'
import { jsonLdFor, metadataFor } from '@/lib/seo'

const p = page('/abu-dhabi')!
export const metadata = metadataFor(p)

export default function Page() {
  return (
    <>
      <div className="page">
        <Dots />
        <Turn><div><main id="main" tabIndex={-1}><Place /><div className="wrap"><Steps at={p.path} /></div></main><Contact /><Footer at={p.path} /></div></Turn>
      </div>
      <JsonLd data={jsonLdFor(p)} />
    </>
  )
}
