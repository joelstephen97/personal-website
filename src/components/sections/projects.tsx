import { entriesOf, page } from '@/content/pages'
import { Shelf } from '@/components/page/shelf'
import { Award } from '@/components/site/award'
import { Part } from '@/components/site/part'

const work = page('/work')!
/** A line each. The Work page says more, and every project has a page of its own. */
const brief = entriesOf(work).map((e) => ({ ...e, text: work.cards.find((c) => c.title === e.title)!.text }))

/** Everything I led, at a glance. */
export function Projects() {
  return (
    <section id="opus" aria-label="Work" className="scroll-mt-4">
      <div className="wrap pt-5 pb-10 wide:pt-7.5 wide:pb-12">
        <Part of="/work" all="All work">Three projects at Opus, one at Otani Trading, and ScamShield, a project of my own.</Part>
        <Shelf of={brief} level={3} brief />
        <Award go className="mt-5" />
      </div>
    </section>
  )
}
