import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Entry } from '@/content/pages'
import { Shelf } from '@/components/page/shelf'
import { Lead, Title, Top } from '@/components/site/text'
import { button } from '@/components/ui/button'

/** The newest articles, on the home page itself. */
export function Writing({ articles }: { articles: Entry[] }) {
  return (
    <section id="writing" aria-label="Writing" className="scroll-mt-4">
      <div className="wrap pt-5 pb-12 wide:pt-7.5 wide:pb-14">
        <Top side={<Link href="/writing" transitionTypes={['nav-forward']} className={button()}>All articles<ArrowRight aria-hidden /></Link>}>
          <Title>What I learned while building</Title>
          <Lead className="wide:max-w-[44rem]">Short articles, with code that runs on this page and numbers from my own tests.</Lead>
        </Top>
        <Shelf of={articles.slice(0, 2)} level={3} />
      </div>
    </section>
  )
}
