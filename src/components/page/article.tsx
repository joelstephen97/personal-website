import type { CSSProperties, ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronRight, Download, Mail } from 'lucide-react'
import { page as find, type Page } from '@/content/pages'
import { site } from '@/content/site'
import { trail } from '@/lib/seo'
import { Dots } from '@/components/site/dots'
import { Footer } from '@/components/site/footer'
import { ThemeButton } from '@/components/site/theme-button'
import { Graph } from './graph'
import { Rich } from './rich'

const menu = ['/experience', '/work', '/writing', '/scamshield'].map((p) => find(p)!)

function Bar({ at }: { at: string }) {
  return (
    <header className="wrap relative z-20 flex items-center justify-between gap-3 py-3 wide:py-4">
      <Link href="/" className="flex h-11 items-center text-[1.0625rem] font-[680] tracking-[-.02em] whitespace-nowrap">{site.name}</Link>
      <nav aria-label="Pages" className="ml-auto flex items-center">
        {menu.map((p) => <Link key={p.path} href={p.path} aria-current={at === p.path ? 'page' : undefined} className="flex h-11 items-center rounded-full px-2.5 text-[.90625rem] font-[560] text-muted-foreground transition-colors hover:text-foreground aria-[current]:text-foreground max-sm:nth-[n+3]:hidden sm:px-3">{p.name}</Link>)}
      </nav>
      <ThemeButton className="-mr-2.5 hover:bg-card" />
    </header>
  )
}

/** One heading on the thread that runs down the page. */
const Step = ({ title, when, children }: { title: string; when?: string; children: ReactNode }) => (
  <section className="step-row">
    <div>
      <h2 className="text-[1.375rem] leading-[1.2] font-[650] tracking-[-.022em] text-balance">{title}</h2>
      {when && <p className="mt-1 text-[.9375rem] font-[560] text-muted-foreground">{when}</p>}
    </div>
    <div className="max-w-[44rem] min-w-0">{children}</div>
  </section>
)

const prose = 'text-[1.0625rem] leading-[1.65] text-pretty text-muted-foreground'

/** A page about one piece of work. All of its text is in the HTML, and only the graph needs JavaScript. */
export function Article({ page: p }: { page: Page }) {
  const path = trail(p)
  return (
    <div className="page" style={{ '--hue': p.hue } as CSSProperties}>
      <Dots />
      <Bar at={p.path} />
      <main className="wrap relative pb-16">
        <article>
          <nav aria-label="Breadcrumb" className="pt-4 wide:pt-5">
            <ol className="flex flex-wrap items-center gap-1 text-[.875rem] font-[560] text-muted-foreground">
              {path.map((t, i) => (
                <li key={t.path} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="size-3.5 text-faint" aria-hidden />}
                  {i < path.length - 1 ? <Link href={t.path} className="link flex min-h-11 items-center">{t.name}</Link> : <span aria-current="page" className="flex min-h-11 items-center text-foreground">{t.name}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <div className="wide:grid wide:min-h-[31rem] wide:grid-cols-[minmax(0,1fr)_44rem] wide:items-center wide:gap-14">
            <div>
              <h1 className="wdth mt-2 text-[2.5rem] leading-[1.02] font-[660] tracking-[-.038em] text-balance wide:mt-0 wide:text-[3.5rem]">{p.heading}</h1>
              <p className="mt-5 max-w-[42rem] text-[1.1875rem] leading-[1.5] text-pretty text-muted-foreground">{p.lead}</p>
              {p.path.startsWith('/writing/') && <p className="mt-4 text-[.9375rem] font-[560] text-muted-foreground">By <Link href="/experience" rel="author" className="link text-foreground">{site.name}</Link>, <time dateTime={p.updated}>{new Date(p.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time></p>}
            </div>
            <div className="max-wide:mt-9"><Graph root={p.root} cards={p.cards} hue={p.hue} /></div>
          </div>

          <div className="steps mt-14 wide:mt-16">
            {p.blocks.map((b) => (
              <Step key={b.title + b.when} title={b.title} when={b.when}>
                <div className="grid gap-4">
                  {b.text.map((t) => <p key={t} className={prose}><Rich text={t} /></p>)}
                  {b.code && <pre tabIndex={0} className="raise overflow-x-auto rounded-[.875rem] bg-card p-4 font-mono text-[.875rem] leading-[1.6] text-foreground"><code>{b.code}</code></pre>}
                  {b.after?.map((t) => <p key={t} className={prose}><Rich text={t} /></p>)}
                </div>
                {b.tools && <ul aria-label="Tools" className="mt-4 flex flex-wrap gap-1.5">{b.tools.map((t) => <li key={t} className="tag">{t}</li>)}</ul>}
              </Step>
            ))}
            {p.questions && (
              <Step title="Questions people ask">
                <div className="grid gap-6">
                  {p.questions.map((q) => (
                    <div key={q.q}>
                      <h3 className="text-[1.0625rem] leading-[1.4] font-[640]">{q.q}</h3>
                      <p className={`mt-1.5 ${prose}`}>{q.a}</p>
                    </div>
                  ))}
                </div>
              </Step>
            )}
          </div>
        </article>

        <aside aria-label="More from Joel" className="mt-16 wide:mt-22">
          <h2 className="wdth text-[1.875rem] leading-[1.05] font-[650] tracking-[-.033em] wide:text-[2.25rem]">Keep reading</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-2 wide:grid-cols-4">
            {p.next.map((n) => find(n)!).map((n) => (
              <li key={n.path}>
                <Link href={n.path} className="raise lift group flex h-full flex-col rounded-[1.125rem] bg-card p-4">
                  <span className="flex items-center gap-2 text-[1rem] font-[640]"><i className="h-4 w-1.5 shrink-0 rounded-full" style={{ background: n.hue }} />{n.name}<ArrowRight className="ml-auto size-4 shrink-0 text-faint transition-transform duration-500 ease-(--spring) group-hover:translate-x-1" aria-hidden /></span>
                  <span className="mt-1.5 text-[.875rem] leading-[1.3125rem] text-muted-foreground">{n.root.text}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`mailto:${site.email}`} className="raise flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-[600] text-primary-foreground"><Mail className="size-4" aria-hidden />Email me</a>
            <a href={site.cv} className="raise lift flex h-12 items-center gap-2 rounded-full bg-card px-6 font-[600]"><Download className="size-4" aria-hidden />My CV</a>
          </div>
        </aside>
      </main>
      <Footer at={p.path} />
    </div>
  )
}
