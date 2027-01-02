import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { jobs, place } from '@/content/work'
import { Part } from '@/components/site/part'

/** My career in five lines, the newest first. Each leads to the whole story. */
export function Roles() {
  return (
    <section id="career" aria-label="Experience" className="scroll-mt-4">
      <div className="wrap pt-5 pb-10 wide:pt-7.5 wide:pb-12">
        <Part of="/experience" all="Full experience">Five roles since 2019, from a Django intern to leading two projects at Opus.</Part>
        <ol className="border-t">
          {jobs.toReversed().map((j) => (
            <li key={j.id} className="group relative border-b py-3.5 has-[a:focus-visible]:rounded-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-6 has-[a:focus-visible]:outline-ring wide:grid wide:grid-cols-[13rem_23rem_minmax(0,1fr)_1.25rem] wide:items-baseline wide:gap-6 wide:py-4">
              <p className="text-[.9375rem] text-muted-foreground">{j.when}</p>
              <h3 className="text-[1.0625rem] leading-[1.35] font-[640]"><Link href={`/experience#${place[j.id]}`} transitionTypes={['nav-forward']} className="outline-none after:absolute after:inset-0">{j.title}, {j.by}</Link></h3>
              <p className="text-[1rem] leading-[1.45] text-pretty text-muted-foreground">{j.points[0]}</p>
              <ArrowRight className="size-5 self-center text-faint transition-transform duration-500 ease-(--spring) group-hover:translate-x-1 max-wide:hidden" aria-hidden />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
