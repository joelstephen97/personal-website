import { Try } from '@/components/board/try'
import { Article } from '@/components/page/article'
import { big } from '@/components/page/parts'
import { JsonLd } from '@/components/site/json-ld'
import { page } from '@/content/pages'
import { jsonLdFor, metadataFor } from '@/lib/seo'

const p = page('/work/canvases/try')!
export const metadata = metadataFor(p)

export default function Page() {
  const top = (
    <>
      <header>
        <h1 className={big}>{p.heading}</h1>
        <p className="mt-4 max-w-[46rem] text-[1.1875rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
      </header>
      <Try />
    </>
  )
  return <><Article page={p} top={top} /><JsonLd data={jsonLdFor(p)} /></>
}
