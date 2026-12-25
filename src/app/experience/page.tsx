import Link from 'next/link'
import { Download, MapPin } from 'lucide-react'
import { Article } from '@/components/page/article'
import { big } from '@/components/page/parts'
import { Record } from '@/components/page/record'
import { Career } from '@/components/sections/career'
import { Skills } from '@/components/sections/skills'
import { JsonLd } from '@/components/site/json-ld'
import { page } from '@/content/pages'
import { site } from '@/content/site'
import { jsonLdFor, metadataFor } from '@/lib/seo'

const p = page('/experience')!
const pill = 'raise flex h-11 items-center gap-2 rounded-full px-5 font-[600]'
export const metadata = metadataFor(p)

export default function Experience() {
  const top = (
    <>
      <header>
        <h1 className={big}>{p.heading}</h1>
        <p className="mt-5 max-w-[42rem] text-[1.1875rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
        <p className="mt-5 flex flex-wrap gap-3 text-[.9375rem]">
          <a href={site.cv} download className={`bg-primary text-primary-foreground ${pill}`}><Download className="size-4" aria-hidden />Download my CV</a>
          <Link href="/abu-dhabi" transitionTypes={['nav-forward']} className={`lift bg-card ${pill}`}><MapPin className="size-4 text-person" aria-hidden />See it on the map</Link>
        </p>
      </header>
      <Career />
      <Record />
    </>
  )
  return <><Article page={p} top={top} after={<Skills />} /><JsonLd data={jsonLdFor(p)} /></>
}
