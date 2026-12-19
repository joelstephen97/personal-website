import type { Entry } from '@/content/pages'
import { Shelf } from '@/components/page/shelf'
import { Part } from '@/components/site/part'

/** The newest articles, on the home page itself. */
export function Writing({ articles }: { articles: Entry[] }) {
  return (
    <section id="writing" aria-label="Writing" className="scroll-mt-4">
      <div className="wrap pt-5 pb-12 wide:pt-7.5 wide:pb-14">
        <Part of="/writing" all="All articles">What I learned while building, with code that runs on this page and numbers from my own tests.</Part>
        <Shelf of={articles.slice(0, 2)} level={3} brief />
      </div>
    </section>
  )
}
