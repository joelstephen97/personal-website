'use client'
import { useEffect, useRef, useState, ViewTransition } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Download } from 'lucide-react'
import { site } from '@/content/site'
import { nameOf, partOf, parts } from '@/content/tree'
import { cn } from '@/lib/cn'
import { FindButton } from './find-button'
import { Glide } from './glide'
import { Tabs } from './tabs'
import { ThemeButton } from './theme-button'
import { WorkMenu } from './work-menu'

// Only a change of page may move things. Small parts that load late must not set off a transition.
const still = { 'nav-forward': 'still', 'nav-back': 'still', 'nav-side': 'still', default: 'none' }
// Nothing in it can show before the live server answers, so it isn't part of the first load.
const Here = dynamic(() => import('@/components/live/here').then((m) => m.Here), { ssr: false })

const item = 'relative flex h-11 items-center rounded-full px-3 text-base font-semibold transition-colors'

/** The same on every page, with every part of the site in view. On a wide screen it never leaves. On a small one it steps aside while someone reads down, and is back with the first move up. A phone or a small tablet has the menu at the bottom instead. */
export function Header() {
  const at = usePathname(), home = at === '/'
  const [state, setState] = useState<'top' | 'away' | 'back'>('top')
  const quiet = useRef(0)
  useEffect(() => {
    const quit = new AbortController(), { signal } = quit
    let last = scrollY
    const look = () => {
      const y = scrollY, d = y - last
      if (y < 40) setState('top')
      // Going to a heading further up is not a wish to see the menu, and it would cover the heading.
      else if (d > 4 || performance.now() < quiet.current) setState('away')
      else if (d < -4) setState('back')
      if (Math.abs(d) > 4) last = y
    }
    addEventListener('scroll', look, { signal, passive: true })
    addEventListener('hashchange', () => (quiet.current = performance.now() + 900), { signal })
    const root = document.documentElement
    let timer = 0
    const land = () => {
      clearTimeout(timer)
      delete root.dataset.glide
    }
    document.addEventListener('click', (e) => {
      const a = e.target instanceof Element ? e.target.closest('a') : null
      if (!a) return
      // A glide that is still going would carry on into the next page.
      if ('glide' in root.dataset) scrollTo({ top: scrollY, behavior: 'instant' })
      land()
      if (!a.hash || a.pathname !== location.pathname) return
      quiet.current = performance.now() + 900
      root.dataset.glide = ''
      timer = window.setTimeout(land, 1200)
    }, { signal, capture: true })
    addEventListener('keydown', land, { signal, capture: true })
    // Arriving in the middle of a page is arriving to read.
    setState(scrollY < 40 ? 'top' : 'away')
    return () => {
      land()
      quit.abort()
    }
  }, [at])

  // The bar at the bottom of a page and the menu on a phone follow the header.
  useEffect(() => void (document.documentElement.dataset.menu = state), [state])

  return (
    <>
    <ViewTransition name="site-header" default="none" update={still}>
      <header data-state={state} className="top fixed inset-x-0 top-0 z-[45]">
        <div className="wrap flex h-14 items-center gap-x-3 sm:h-16">
          <Link href="/" aria-label={`${site.name}, home`} aria-current={home ? 'page' : undefined} transitionTypes={home ? undefined : ['nav-back']} className={cn('-ml-1 flex h-11 items-center px-1 text-[1.0625rem] font-[680] tracking-[-.02em] whitespace-nowrap transition-[opacity,translate] duration-300', home && state === 'top' && 'pointer-events-none -translate-y-2 opacity-0')}>{site.name}</Link>
          {/* It arrives late and grows as people join. Here, at the front, it pushes nothing aside. */}
          <div className="ml-auto flex items-center menu:-mr-3">{(home || at === '/work/canvases/try') && <Here />}</div>
          <nav aria-label="Main" className="max-menu:hidden menu:ml-3">
            <ul className="flex items-center">
              {parts.map((p) => {
                const on = at === p, lit = partOf(at) === p
                const link = (
                    <Link href={p} transitionTypes={['nav-side']} aria-current={on ? 'page' : lit ? 'true' : undefined} className={cn(item, p === '/work' && 'pr-2', lit ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                      {lit && <Glide id="menu" className="absolute inset-x-0 inset-y-1.5 rounded-full bg-[color-mix(in_oklab,var(--ink)_9%,transparent)]" />}
                      <span className="relative">{nameOf(p)}</span>
                    </Link>
                )
                return <li key={p}>{p === '/work' ? <WorkMenu at={at}>{link}</WorkMenu> : link}</li>
              })}
              <li><a href="#contact" className={cn(item, 'text-muted-foreground hover:text-foreground')}>Contact</a></li>
            </ul>
          </nav>
          <div className="flex items-center max-menu:-ml-3"><a href={site.cv} download className="flex h-11 items-center gap-1.5 rounded-full px-3 text-base font-semibold text-foreground transition-colors hover:bg-card wide:hidden"><Download className="size-4" aria-hidden />CV</a><FindButton /><ThemeButton className="-mr-2.5 hover:bg-card" /></div>
        </div>
      </header>
    </ViewTransition>
    <ViewTransition name="site-tabs" default="none" update={still}><Tabs at={at} /></ViewTransition>
    </>
  )
}
