import { Article } from '@/components/page/article'
import { ScamShield } from '@/components/sections/scamshield'
import { JsonLd } from '@/components/site/json-ld'
import { page } from '@/content/pages'
import { jsonLdFor, metadataFor } from '@/lib/seo'

const p = page('/scamshield')!
export const metadata = metadataFor(p)

export default function Page() {
  return <><Article page={p} top={<ScamShield page={p} />} /><JsonLd data={jsonLdFor(p)} /></>
}
