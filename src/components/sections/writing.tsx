import type { Entry } from '@/content/pages'
import { IndexList } from '@/components/page/index-list'
import { Part } from '@/components/site/part'

/** The newest articles, on the home page itself. */
export function Writing({ articles }: { articles: Entry[] }) {
  return (
    <section id="writing" aria-label="Writing" className="scroll-mt-4">
      <div className="wrap pt-5 pb-12 wide:pt-7.5 wide:pb-14">
        <Part of="/writing" all="All articles">From my work on large frontends, with measured numbers.</Part>
        <IndexList of={articles.slice(0, 3)} level={3} />
      </div>
    </section>
  )
}
