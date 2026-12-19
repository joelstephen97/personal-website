'use client'
import { useEffect, useRef } from 'react'
import { run, still } from '@/lib/canvas/loop'
import { feel, spring, step } from '@/lib/canvas/spring'

const lines = ['Joel', 'Stephen']
const REACH = 190

/** My name. Its letters rise on arrival, then swell towards the pointer. The typeface itself is what moves. */
export function Name() {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || still() || !matchMedia('(hover: hover) and (width >= 75rem)').matches) return
    const letters = [...el.querySelectorAll<HTMLElement>('[data-letter]')].map((l) => ({ l, s: spring(0, feel(0.35, 0.25)) }))
    const tick = (dt: number) => {
      let busy = false
      for (const { l, s } of letters) {
        if (!step(s, dt, 0.002)) {
          if (s.to === 0) l.style.fontVariationSettings = ''
          continue
        }
        busy = true
        l.style.fontVariationSettings = `"wght" ${(660 + s.x * 240).toFixed(0)}, "wdth" ${(108 + s.x * 17).toFixed(1)}`
      }
      return busy
    }
    const aim = (x: number, y: number) => {
      const u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16
      for (const { l, s } of letters) {
        const r = l.getBoundingClientRect()
        const far = Math.hypot(x - r.left - r.width / 2, (y - r.top - r.height / 2) * 1.2) / (REACH * u)
        s.to = Math.max(0, 1 - far) ** 1.4
      }
      run(tick)
    }
    const quit = new AbortController()
    let near = false
    addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect()
      const here = e.clientX < r.right + 120 && e.clientY < r.bottom + 120 && e.clientY > r.top - 120 && e.pointerType === 'mouse'
      if (here || near) aim(here ? e.clientX : -9999, e.clientY)
      near = here
    }, { passive: true, signal: quit.signal })
    return () => quit.abort()
  }, [])
  return (
    <h1 ref={ref} className="text-[min(5rem,19vw)] md:max-wide:text-[min(5rem,9.4vw)] leading-[.92] font-[660] tracking-[-.045em] [font-stretch:108%] wide:text-[5.75rem]">
      <span className="sr-only">Joel Stephen</span>
      {lines.map((t, i) => (
        <span key={t} className="name" aria-hidden>
          {[...t].map((c, j) => <span key={j} data-letter style={{ '--i': j + i * 3 } as React.CSSProperties}>{c}</span>)}
        </span>
      ))}
    </h1>
  )
}
