import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { GraphScene } from '@/components/scenes/scenes'
import { entriesOf, page } from '@/content/pages'
import { Shelf } from '@/components/page/shelf'
import { Award } from '@/components/site/award'
import { Part } from '@/components/site/part'

const work = page('/work')!
/** A line each. The Work page says more, and every project has a page of its own. */
const brief = entriesOf(work).slice(0, 5).map((e) => ({ ...e, text: work.cards.find((c) => c.title === e.title)!.text }))

/** The five to start with. The rest are one click further. */
export function Projects() {
  return (
    <section id="opus" aria-label="Work" className="scroll-mt-4">
      <div className="wrap pt-5 pb-10 wide:pt-7.5 wide:pb-12">
        <Part of="/work" all="All work">Three projects at Opus, one at Otani Trading, and ScamShield, a project of my own.</Part>
        <Shelf of={brief} level={3} brief />
        <div className="mt-5 grid gap-5 max-md:gap-3 wide:grid-cols-2">
          <Award go />
          <div className="lift raise group relative flex gap-5 rounded-[1.375rem] bg-card p-4 [--hue:var(--wc)] max-sm:flex-col sm:items-center wide:p-5">
            <div className="w-full shrink-0 max-sm:hidden sm:w-48"><GraphScene /></div>
            <div className="min-w-0 max-sm:px-1">
              <h3 className="text-[1.25rem] leading-[1.2] font-[660] tracking-[-.02em] wide:text-[1.5rem]">A canvas with 10,000 steps</h3>
              <p className="mt-2 text-[1rem] leading-[1.5] text-pretty text-muted-foreground">Made to be tried. Turn off what keeps it fast, and feel what each trick does.</p>
              <Link href="/work/canvases/try" transitionTypes={['nav-forward']} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[1rem] font-[620] after:absolute after:inset-0 after:rounded-[inherit]"><span className="link">Try to slow it down</span><ArrowRight className="size-4 transition-transform duration-500 ease-(--spring) group-hover:translate-x-1" aria-hidden /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
