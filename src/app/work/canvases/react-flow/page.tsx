import { LateFilm } from '@/components/film/late-film'
import { Demo } from '@/components/flow/late'
import { Article } from '@/components/page/article'
import { big } from '@/components/page/parts'
import { JsonLd } from '@/components/site/json-ld'
import { page } from '@/content/pages'
import { jsonLdFor, metadataFor } from '@/lib/seo'

const p = page('/work/canvases/react-flow')!
export const metadata = metadataFor(p)

const live = {
  magnet: <Demo of="magnet" />, rope: <Demo of="rope" />, around: <Demo of="around" />, groups: <Demo of="groups" />,
  doubt: <Demo of="doubt" />, together: <Demo of="together" />, flight: <Demo of="flight" />,
}

export default function Page() {
  const top = (
    <>
      <header>
        <h1 className={big}>{p.heading}</h1>
        <p className="mt-4 max-w-[46rem] text-[1.1875rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
      </header>
      <section id="film" aria-label="The film" className="mt-7 scroll-mt-20"><LateFilm /></section>
    </>
  )
  return <><Article page={p} top={top} live={live} /><JsonLd data={jsonLdFor(p)} /></>
}
