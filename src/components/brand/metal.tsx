'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { cn } from '@/lib/cn'
import { stirred } from '@/lib/stirred'
import { useTheme } from '@/lib/theme'

const MetalFx = dynamic(() => import('metal-fx').then((m) => m.MetalFx), { ssr: false })

/**
 * A ring of moving metal behind a pill. The pill itself is ordinary HTML and works without it.
 * The ring is drawn with WebGL, so it waits for a person, then for the pill to be near the screen and the page to be idle.
 */
export function Metal({ preset, className, children }: { preset: 'gold' | 'chromatic'; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [on, setOn] = useState(false)
  const theme = useTheme()
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let idle = 0, alive = true
    const later = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 400))
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return
      io.disconnect()
      idle = later(() => setOn(true), { timeout: 2500 })
    }, { rootMargin: '30% 0px' })
    void stirred().then(() => alive && io.observe(el))
    return () => {
      alive = false
      io.disconnect()
      window.cancelIdleCallback?.(idle)
    }
  }, [])
  return (
    <span ref={ref} className={cn('relative inline-grid rounded-full', className)}>
      <span className="col-start-1 row-start-1 grid rounded-full shadow-[0_0_0_1.5px_var(--line-2)] *:h-full *:w-full" aria-hidden>
        {on && <MetalFx variant="button" preset={preset} theme={theme} strength={0.9} style={{ display: 'grid' }}><span className="block size-full rounded-full bg-card" /></MetalFx>}
      </span>
      <span className="relative col-start-1 row-start-1 grid">{children}</span>
    </span>
  )
}
