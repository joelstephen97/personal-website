import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { idOf, type Block, type Page, type Part } from '@/content/pages'
import { trail } from '@/lib/seo'
import { Award } from '@/components/site/award'
import { Code } from './code'
import { Rich } from './rich'
import { Flow } from './flow'
import { Table } from './table'

const body = 'text-pretty text-[color-mix(in_oklab,var(--ink)_84%,var(--bg))]'
export const big = 'wdth mt-2 text-[2.5rem] leading-[1.02] font-[660] tracking-[-.038em] text-balance wide:text-[3.5rem]'
export const prose = `text-[1.125rem] leading-[1.65] ${body}`
const Tools = ({ of, className = 'mt-4' }: { of: string[]; className?: string }) => <ul aria-label="Tools" className={`flex flex-wrap gap-1.5 ${className}`}>{of.map((t) => <li key={t} className="tag">{t}</li>)}</ul>

/** Where this page is in the site. Every step but the last is a way back. */
export function Crumbs({ page }: { page: Page }) {
  const path = trail(page)
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-[.9375rem] font-[560] text-muted-foreground">
        {path.map((t, i) => (
          <li key={t.path} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5 text-faint" aria-hidden />}
            {i < path.length - 1 ? <Link href={t.path} transitionTypes={['nav-back']} className="link flex min-h-11 items-center">{i ? t.name : 'Home'}</Link> : <span aria-current="page" className="flex min-h-11 items-center text-foreground">{t.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** One project or role, inside a job. */
function Piece({ of: x }: { of: Part }) {
  const bare = !x.points.length
  return (
    <section id={x.id} aria-labelledby={`${x.id}-name`} className={bare ? 'mark' : 'mark rounded-[1.375rem] bg-card p-5 shadow-(--lift-1) wide:p-6'}>
      <h3 id={`${x.id}-name`} className="text-[1.1875rem] leading-[1.25] font-[660] tracking-[-.018em]">{x.title}</h3>
      {(x.by || x.when) && <p className="mt-0.5 text-[.9375rem] font-[540] text-muted-foreground">{[x.by, x.when].filter(Boolean).join(', ')}</p>}
      {!bare && <ul className="points mt-3 grid gap-2">{x.points.map((t) => <li key={t} className={`text-[1rem] leading-[1.5] ${body}`}><Rich text={t} /></li>)}</ul>}
      {x.tools && <Tools of={x.tools} className={bare ? 'mt-2' : 'mt-4'} />}
      {x.award && <img src="/opus-impact-award-2026.webp" width={450} height={400} loading="lazy" decoding="async" alt="The Opus Impact Award 2026, engraved in a block of glass" className="mt-4 aspect-[16/10] h-auto w-full rounded-[.875rem] object-cover" />}
      {x.more && <Link href={x.more.to} transitionTypes={['nav-forward']} className="group mt-3 inline-flex min-h-11 items-center gap-1.5 text-[1rem] font-[620]"><span className="link">{x.more.text}</span><ArrowRight className="size-4 transition-transform duration-500 ease-(--spring) group-hover:translate-x-1" aria-hidden /></Link>}
    </section>
  )
}

/** A job: who for, as what, when and where, all readable at a glance. What was done follows. */
export function Job({ of: b }: { of: Block }) {
  const id = idOf(b)
  return (
    <section id={id} aria-labelledby={`${id}-name`} className="mark pb-14 wide:pb-18">
      <header className="wide:flex wide:items-end wide:justify-between wide:gap-8">
        <div>
          <h2 id={`${id}-name`} className="wdth text-[1.875rem] leading-[1.08] font-[660] tracking-[-.033em] wide:text-[2.375rem]">{b.title}</h2>
          {b.by && <p className="mt-1.5 text-[1.125rem] leading-[1.35] font-[620]">{b.by}</p>}
        </div>
        {(b.when || b.place) && (
          <p className="shrink-0 text-[1rem] leading-[1.5] text-muted-foreground max-wide:mt-1 wide:text-right">
            {b.when && <span className="font-[620] text-foreground wide:block">{b.when}</span>}{b.when && b.place && <span className="wide:hidden">, </span>}{b.place}
          </p>
        )}
      </header>
      <div className="mt-4 grid max-w-[42rem] gap-3">{b.text.map((t) => <p key={t} className={prose}><Rich text={t} /></p>)}</div>
      {b.tools && <Tools of={b.tools} />}
      {b.parts && <div className={`mt-6 grid gap-5 md:grid-cols-2 ${b.id === 'skills' ? 'gap-y-6 wide:grid-cols-3' : ''}`}>{b.parts.map((x) => <Piece key={x.id} of={x} />)}</div>}
    </section>
  )
}

export const Chapter = ({ of: b, live }: { of: Block; live?: ReactNode }) => (
  <section id={idOf(b)} className="mark pb-11">
    <h2 className="text-[1.5rem] leading-[1.2] font-[660] tracking-[-.024em] text-balance wide:text-[1.75rem]">{b.title}</h2>
    <div className="mt-3.5 grid gap-4.5 [&>*]:min-w-0">
      {live}
      {b.text.map((t) => <p key={t} className={prose}><Rich text={t} /></p>)}
      {b.code && <Code text={b.code} file={b.file} />}
      {b.table && <Table of={b.table} />}
      {b.after?.map((t) => <p key={t} className={prose}><Rich text={t} /></p>)}
      {b.flow && <Flow of={b.flow} />}
    </div>
    {b.award && <Award className="mt-6" />}
    {b.shots && (
      <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_2.147fr] sm:items-start">
        {b.shots.map((s) => (
          <figure key={s.src}>
            <img src={s.src} width={s.w} height={s.h} loading="lazy" decoding="async" alt={s.alt} className="lift h-auto w-full rounded-[.875rem] max-sm:max-w-[20rem]" />
            <figcaption className="mt-2.5 text-[.9375rem] leading-[1.45] text-muted-foreground">{s.text}</figcaption>
          </figure>
        ))}
      </div>
    )}
    {b.tools && <Tools of={b.tools} />}
  </section>
)
