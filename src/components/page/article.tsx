import { ViewTransition, type CSSProperties, type ReactNode } from 'react'
import Link from 'next/link'
import { articles, entriesOf, idOf, PUBLISHED, type Page } from '@/content/pages'
import { play } from '@/content/menu'
import { site } from '@/content/site'
import { hueOf } from '@/content/tree'
import { day, moment } from '@/lib/day'
import { trail } from '@/lib/seo'
import { Picture } from '@/components/scenes/scenes'
import { Dots } from '@/components/site/dots'
import { Contact } from '@/components/site/contact'
import { Footer } from '@/components/site/footer'
import { Steps } from '@/components/site/steps'
import { Turn } from '@/components/site/turn'
import { Contents, type Item } from './contents'
import { Chapter, Crumbs, Job, big, prose } from './parts'
import { IndexList } from './index-list'
import { Shelf } from './shelf'


/** "Sep 2019 to Feb 2023" becomes "2019 to 2023", for the narrow list. */
const years = (when: string) => {
  const [a, b = a] = [...when.matchAll(/\d{4}/g)].map((m) => m[0])
  return when.endsWith('now') ? `${a} to now` : a === b ? a : `${a} to ${b}`
}

/**
 * Any page but the home page and the map. All of its text is in the HTML.
 * What only some pages need comes in from their own route, so no page loads the scripts of another.
 */
type Props = { page: Page; top?: ReactNode; after?: ReactNode; /** Something that works, for the chapter with that id. It goes before the chapter's text. */ live?: Record<string, ReactNode> }
export function Article({ page: p, top, after, live }: Props) {
  const list = entriesOf(p), back = trail(p).at(-2)!
  return (
    <div className="page reading" style={{ '--hue': p.hue } as CSSProperties}>
      <Dots />
      <Turn>
        <div>
          <main id="main" tabIndex={-1} className="wrap relative pt-18 pb-10">
            <Crumbs page={p} />
            {list.length > 0 ? (
              <>
                <h1 className={big}>{p.heading}</h1>
                <p className="mt-4 max-w-[42rem] text-[1.1875rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
                {p.path === '/writing' ? <IndexList of={list} className="mt-8 wide:mt-10" /> : <Shelf of={list} className="mt-8 wide:mt-9" />}
                {p.path === '/work' && (
                  <section aria-labelledby="play" className="mt-12 wide:mt-16">
                    <h2 id="play" className="text-[1.5rem] leading-[1.2] font-[660] tracking-[-.024em] wide:text-[1.75rem]">Two to play with</h2>
                    <Shelf of={play.map((x) => ({ title: x.name, by: 'In your browser', text: x.text, scene: x.scene, hue: hueOf(x.to), to: x.to }))} level={3} brief className="mt-5" />
                  </section>
                )}
              </>
            ) : <Whole page={p} top={top} after={after} live={live} back={back.path === '/' ? { name: 'Home', path: '/' } : back} />}
            <Steps at={p.path} />
          </main>
          <Contact />
          <Footer at={p.path} className={list.length ? '' : 'max-wide:pb-28'} />
        </div>
      </Turn>
    </div>
  )
}

function Whole({ page: p, top, after, live, back }: Props & { back: { name: string; path: string } }) {
  const jobs = p.kind === 'about'
  // The skills are a canvas of their own, below the text. The plain list is for readers without one.
  const blocks = p.blocks.filter((b) => b.id !== 'skills')
  const items: Item[] = [
    ...blocks.map((b) => ({ id: idOf(b), name: b.short ?? b.title, note: jobs && b.when ? years(b.when) : undefined, parts: b.parts?.map((x) => ({ id: x.id, name: x.title })) })),
    ...(p.questions ? [{ id: 'questions', name: 'Questions people ask' }] : []),
    ...(jobs ? [{ id: 'skills', name: 'Skills' }] : []),
  ]
  return (
    <article>
      {top ?? <PostTop page={p} />}
      <div className="mt-11 wide:mt-14 wide:grid wide:grid-cols-[15.5rem_minmax(0,1fr)] wide:gap-14">
        <Contents of={items} back={back} />
        <div className={jobs ? '' : 'max-w-[42rem]'}>
          {blocks.map((b) => (jobs ? <Job key={idOf(b)} of={b} /> : <Chapter key={idOf(b)} of={b} live={live?.[idOf(b)]} />))}
          {p.questions && (
            <section id="questions" className="mark max-w-[42rem]">
              <h2 className="text-[1.5rem] leading-[1.2] font-[660] tracking-[-.024em] wide:text-[1.75rem]">Questions people ask</h2>
              <div className="mt-4 grid gap-6">{p.questions.map((q) => <div key={q.q}><h3 className="text-[1.125rem] leading-[1.4] font-[640]">{q.q}</h3><p className={`mt-1.5 ${prose}`}>{q.a}</p></div>)}</div>
            </section>
          )}
        </div>
      </div>
      {after}
    </article>
  )
}

/** An article opens with its words. The picture is the one from the list, and it travels here from there. */
function PostTop({ page: p }: { page: Page }) {
  const first = p.published ?? PUBLISHED
  return (
    <header className="wide:grid wide:grid-cols-[minmax(0,1fr)_27rem] wide:items-center wide:gap-16 wide:pt-4">
      <div>
        <h1 className="wdth mt-2 text-[2.375rem] leading-[1.04] font-[660] tracking-[-.036em] text-balance wide:text-[3.25rem]">{p.heading}</h1>
        <p className="mt-4 text-[1rem] font-[560] text-muted-foreground">By <Link href="/experience" rel="author" className="link text-foreground">{site.name}</Link>, published <time dateTime={moment(first)}>{day(first)}</time>{p.updated !== first && <>, updated <time dateTime={moment(p.updated)}>{day(p.updated)}</time></>}, {articles.find((a) => a.to === p.path)?.minutes} min read</p>
        <p className="mt-5 max-w-[42rem] text-[1.25rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
      </div>
      {p.scene && <ViewTransition name={`scene${p.path.replaceAll('/', '-')}`} share="morph" default="none"><div className="lift rounded-[1.375rem] bg-card pt-1.5 pb-px max-wide:hidden"><Picture of={p.scene} /></div></ViewTransition>}
    </header>
  )
}
