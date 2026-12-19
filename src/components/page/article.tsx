import { ViewTransition, type CSSProperties } from 'react'
import Link from 'next/link'
import { Download, MapPin } from 'lucide-react'
import { articles, entriesOf, idOf, type Page } from '@/content/pages'
import { site } from '@/content/site'
import { day } from '@/lib/day'
import { trail } from '@/lib/seo'
import { Picture } from '@/components/scenes/scenes'
import { Try } from '@/components/board/try'
import { Career } from '@/components/sections/career'
import { ScamShield } from '@/components/sections/scamshield'
import { Skills } from '@/components/sections/skills'
import { Dots } from '@/components/site/dots'
import { Contact } from '@/components/site/contact'
import { Footer } from '@/components/site/footer'
import { Steps } from '@/components/site/steps'
import { Turn } from '@/components/site/turn'
import { Contents, type Item } from './contents'
import { Graph } from './graph'
import { Chapter, Crumbs, Job, prose } from './parts'
import { Shelf } from './shelf'

const pill = 'flex items-center gap-2 rounded-full font-[600]'
const big = 'wdth mt-2 text-[2.5rem] leading-[1.02] font-[660] tracking-[-.038em] text-balance wide:text-[3.5rem]'

/** "Sep 2019 to Feb 2023" becomes "2019 to 2023", for the narrow list. */
const years = (when: string) => {
  const [a, b = a] = [...when.matchAll(/\d{4}/g)].map((m) => m[0])
  return when.endsWith('now') ? `${a} to now` : a === b ? a : `${a} to ${b}`
}

/** Any page but the home page and the map. All of its text is in the HTML. */
export function Article({ page: p }: { page: Page }) {
  const list = entriesOf(p), back = trail(p).at(-2)!
  return (
    <div className="page reading" style={{ '--hue': p.hue } as CSSProperties}>
      <Dots />
      <Turn>
        <div>
          <main id="main" tabIndex={-1} className="wrap relative pt-26 pb-10 sm:pt-18">
            <Crumbs page={p} />
            {list.length > 0 ? (
              <>
                <h1 className={big}>{p.heading}</h1>
                <p className="mt-4 max-w-[42rem] text-[1.1875rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
                <Shelf of={list} className="mt-8 wide:mt-9" />
              </>
            ) : <Whole page={p} back={back.path === '/' ? { name: 'Home', path: '/' } : back} />}
            <Steps at={p.path} />
          </main>
          <Contact />
          <Footer at={p.path} className={list.length ? '' : 'max-wide:pb-28'} />
        </div>
      </Turn>
    </div>
  )
}

function Whole({ page: p, back }: { page: Page; back: { name: string; path: string } }) {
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
      {p.path.startsWith('/writing/') ? <PostTop page={p} /> : p.kind === 'app' ? <ScamShield page={p} /> : p.path === '/work/canvases/try' ? <><header><h1 className={big}>{p.heading}</h1><p className="mt-4 max-w-[46rem] text-[1.1875rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p></header><Try /></> : <PageTop page={p} jobs={jobs} />}
      {jobs && <Career />}
      <div className="mt-11 wide:mt-14 wide:grid wide:grid-cols-[15.5rem_minmax(0,1fr)] wide:gap-14">
        <Contents of={items} back={back} />
        <div className={jobs ? '' : 'max-w-[42rem]'}>
          {blocks.map((b) => (jobs ? <Job key={idOf(b)} of={b} /> : <Chapter key={idOf(b)} of={b} />))}
          {p.questions && (
            <section id="questions" className="mark max-w-[42rem]">
              <h2 className="text-[1.5rem] leading-[1.2] font-[660] tracking-[-.024em] wide:text-[1.75rem]">Questions people ask</h2>
              <div className="mt-4 grid gap-6">{p.questions.map((q) => <div key={q.q}><h3 className="text-[1.125rem] leading-[1.4] font-[640]">{q.q}</h3><p className={`mt-1.5 ${prose}`}>{q.a}</p></div>)}</div>
            </section>
          )}
        </div>
      </div>
      {jobs && <Skills />}
    </article>
  )
}

/** An article opens with its words. The picture is the one from the list, and it travels here from there. */
function PostTop({ page: p }: { page: Page }) {
  return (
    <header className="wide:grid wide:grid-cols-[minmax(0,1fr)_27rem] wide:items-center wide:gap-16 wide:pt-4">
      <div>
        <h1 className="wdth mt-2 text-[2.375rem] leading-[1.04] font-[660] tracking-[-.036em] text-balance wide:text-[3.25rem]">{p.heading}</h1>
        <p className="mt-4 text-[1rem] font-[560] text-muted-foreground">By <Link href="/experience" rel="author" className="link text-foreground">{site.name}</Link>, <time dateTime={p.updated}>{day(p.updated)}</time>, {articles.find((a) => a.to === p.path)?.minutes} min read</p>
        <p className="mt-5 max-w-[42rem] text-[1.25rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
      </div>
      {p.scene && <ViewTransition name={`scene${p.path.replaceAll('/', '-')}`} share="morph" default="none"><div className="lift rounded-[1.375rem] bg-card pt-1.5 pb-px max-wide:hidden"><Picture of={p.scene} /></div></ViewTransition>}
    </header>
  )
}

function PageTop({ page: p, jobs }: { page: Page; jobs: boolean }) {
  return (
    <header className={jobs ? '' : 'wide:grid wide:min-h-[27rem] wide:grid-cols-[minmax(0,1fr)_44rem] wide:items-center wide:gap-14'}>
      <div>
        <h1 className={big}>{p.heading}</h1>
        <p className="mt-5 max-w-[42rem] text-[1.1875rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
        {jobs && (
          <p className="mt-5 flex flex-wrap gap-3 text-[.9375rem]">
            <a href={site.cv} download className={`raise h-11 bg-primary px-5 text-primary-foreground ${pill}`}><Download className="size-4" aria-hidden />Download my CV</a>
            <Link href="/abu-dhabi" transitionTypes={['nav-forward']} className={`raise lift h-11 bg-card px-5 ${pill}`}><MapPin className="size-4 text-person" aria-hidden />See it on the map</Link>
          </p>
        )}
      </div>
      {!jobs && <ViewTransition name={`scene${p.path.replaceAll('/', '-')}`} share="morph" default="none"><div className="max-wide:hidden"><Graph root={p.root} cards={p.cards} hue={p.hue} /></div></ViewTransition>}
    </header>
  )
}
