'use client'
import { useEffect, useRef, useState, ViewTransition } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { page } from '@/content/pages'
import { site } from '@/content/site'
import { cn } from '@/lib/cn'
import { Glide } from './glide'
import { ThemeButton } from './theme-button'

// Only a change of page may move things. Small parts that load late must not set off a transition.
const still = { 'nav-forward': 'still', 'nav-back': 'still', 'nav-side': 'still', default: 'none' }
const menu = ['/experience', '/work', '/writing', '/scamshield'].map((p) => page(p)!)
// Nothing in it can show before the live server answers, so it isn't part of the first load.
const Here = dynamic(() => import('@/components/live/here').then((m) => m.Here), { ssr: false })

/** The same on every page, with every part of the site in view. It steps aside while someone reads down, and is back with the first move up. */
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
    document.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('a[href^="#"]')) quiet.current = performance.now() + 900
    }, { signal, capture: true })
    // Arriving in the middle of a page is arriving to read.
    setState(scrollY < 40 ? 'top' : 'away')
    return () => quit.abort()
  }, [at])

  return (
    <ViewTransition name="site-header" default="none" update={still}>
      <header data-state={state} className="top fixed inset-x-0 top-0 z-[45]">
        <div className="wrap flex flex-wrap items-center gap-x-3 sm:h-16 max-sm:pt-1.5">
          <Link href="/" aria-label={`${site.name}, home`} aria-current={home ? 'page' : undefined} transitionTypes={home ? undefined : ['nav-back']} className={cn('-ml-1 flex h-11 items-center px-1 text-[1.0625rem] font-[680] tracking-[-.02em] whitespace-nowrap transition-[opacity,translate] duration-300', home && state === 'top' && 'pointer-events-none -translate-y-2 opacity-0')}>{site.name}</Link>
          <nav aria-label="Main" className="max-sm:order-last max-sm:-mx-2 max-sm:w-[calc(100%+1rem)] sm:ml-auto">
            <ul className="flex items-center max-sm:justify-between">
              {menu.map((p) => {
                const on = at === p.path, inside = !on && at.startsWith(`${p.path}/`)
                return (
                  <li key={p.path}>
                    <Link href={p.path} transitionTypes={['nav-side']} aria-current={on ? 'page' : inside ? 'true' : undefined} className={cn('relative flex h-11 items-center rounded-full px-[min(.75rem,2.4vw)] text-[min(.9375rem,3.9vw)] font-[600] transition-colors', on || inside ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                      {(on || inside) && <Glide id="menu" className="absolute inset-x-0 inset-y-1.5 rounded-full bg-[color-mix(in_oklab,var(--ink)_9%,transparent)]" />}
                      <span className="relative">{p.name}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="flex items-center max-sm:ml-auto">{home && <Here />}<ThemeButton className="-mr-2.5 hover:bg-card" /></div>
        </div>
      </header>
    </ViewTransition>
  )
}
