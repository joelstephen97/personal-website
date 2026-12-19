'use client'
import type { CSSProperties } from 'react'
import { ArrowUpRight, Download, Mail, UserRoundSearch, type LucideIcon } from 'lucide-react'
import { moreIcon } from '@/content/icons'
import { site } from '@/content/site'
import { more } from '@/content/work'
import { count } from '@/lib/count'
import { cn } from '@/lib/cn'
import { useSeen } from '@/lib/seen'
import { GitHubMark, WorkBadge } from '@/components/brand/marks'
import { Metal } from '@/components/brand/metal'
import { Card, Note } from '@/components/canvas/card'
import { CookieChoice } from '@/components/site/google'
import { Title } from '@/components/site/text'

const ways: { title: string; by: string; href: string; icon?: LucideIcon; work?: boolean }[] = [
  { title: 'GitHub', by: 'joelstephen97, my own projects', href: site.github },
  { title: 'GitHub', by: 'joel-aaico at Opus, private code', href: site.work, work: true },
  { title: 'LinkedIn', by: 'joelthomasstephen', href: site.linkedin, icon: UserRoundSearch },
  { title: 'Email', by: site.email, href: `mailto:${site.email}`, icon: Mail },
]
const late = (i: number) => ({ '--d': `${i * 0.06}s` }) as CSSProperties

function Pop({ i, children }: { i: number; children: React.ReactNode }) {
  const ref = useSeen<HTMLLIElement>(0.35)
  return <li ref={ref} className="pop-in" style={late(i)}>{children}</li>
}

/** Everything else, and how to reach me. */
export function Contact() {
  return (
    <section id="contact" aria-label="More, and contact" className="scroll-mt-4">
      <div className="wrap pt-5 pb-28 wide:pt-6 wide:pb-24">
        <Title>Also worth knowing</Title>
        <ul className="mt-6 grid gap-4 md:grid-cols-2 wide:grid-cols-4">
          {more.map((c, i) => (
            <Pop key={c.title} i={i}><div className="raise h-full"><Card className="h-full" wrap title={c.title} by={c.by} icon={moreIcon[c.icon]} hue={c.hue}><Note>{c.text}</Note></Card></div></Pop>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-5 wide:mt-12">
          <Title>Want the whole story?</Title>
          <Metal preset="chromatic">
            <a href={site.cv} download onClick={() => count('cv')} className="group flex h-14 min-w-62 items-center justify-center gap-3 rounded-full px-7 text-[1.09375rem] font-[620]"><Download className="size-5 transition-transform duration-500 ease-(--spring) group-hover:translate-y-1" aria-hidden />Download my CV</a>
          </Metal>
        </div>
        <ul className="mt-6 grid gap-4 md:grid-cols-2 wide:grid-cols-4">
          {ways.map(({ title, by, href, icon: Icon, work }, i) => (
            <Pop key={href} i={i}>
              <a href={href} className={cn('raise group flex h-17 items-center gap-3 rounded-[1.125rem] px-4', work ? 'work' : 'lift bg-card')}>
                {Icon ? <Icon className="size-[1.3125rem] shrink-0" aria-hidden /> : <GitHubMark className="size-[1.3125rem]" />}
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[.96875rem] leading-[1.3125rem] font-[640]">{title}{work && <WorkBadge />}</span>
                  <span className="block truncate text-[.84375rem] leading-[1.1875rem] text-muted-foreground">{by}</span>
                </span>
                <ArrowUpRight className="size-[1.125rem] shrink-0 text-faint transition-transform duration-500 ease-(--spring) group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </a>
            </Pop>
          ))}
        </ul>
        <CookieChoice />
      </div>
    </section>
  )
}
