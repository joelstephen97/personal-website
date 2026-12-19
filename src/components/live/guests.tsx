'use client'
import { useCallback, useEffect } from 'react'
import { run, still } from '@/lib/canvas/loop'
import { rippleAt } from '@/lib/canvas/ripple'
import { called, colour } from '@/lib/live/person'
import type { Guest } from '@/lib/live/protocol'
import { places, start, useRoom, watch } from '@/lib/live/room'
import { ARROW, Label } from './pointer'

type Moving = { el: HTMLElement; x: number; y: number; set: boolean }
const cursors = new Map<number, Moving>()

/** The same card may be somewhere else on this screen, so each place is looked up where it is now. */
function target(id: number) {
  const at = places.get(id)
  const section = at && document.getElementById(at.s)
  if (!section) return null
  const r = ((at.c && section.querySelector(`[data-card="${CSS.escape(at.c)}"]`)) || section).getBoundingClientRect()
  return { x: r.left + scrollX + r.width * at.x, y: r.top + scrollY + r.height * at.y }
}

function tick(dt: number) {
  let busy = false
  for (const [id, c] of cursors) {
    const to = target(id)
    if (!to) continue
    const dx = to.x - c.x, dy = to.y - c.y
    // From one end of the page to the other there is nothing to see in between.
    const k = !c.set || still() || Math.hypot(dx, dy) > innerHeight * 1.5 ? 1 : 1 - Math.exp(-dt * 17)
    c.set = true
    c.x += dx * k
    c.y += dy * k
    c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`
    if (Math.hypot(to.x - c.x, to.y - c.y) > 0.3) busy = true
  }
  return busy
}

/** Everyone else on the page. */
export function Guests() {
  const { guests } = useRoom()
  useEffect(() => start(), [])
  useEffect(() => {
    const go = () => run(tick)
    const stop = watch(({ id, kind }) => {
      const c = cursors.get(id)
      c?.el.toggleAttribute('data-away', kind === 'away')
      const to = kind === 'tap' && target(id)
      if (c && to) {
        c.el.dataset.press = ''
        setTimeout(() => delete c.el.dataset.press, 160)
        rippleAt({ ...to, hue: getComputedStyle(c.el).getPropertyValue('--hue').trim() })
      }
      go()
    })
    // Cards can move without their guest moving, after a resize or a tidy up.
    const check = setInterval(() => cursors.size && go(), 700)
    addEventListener('resize', go)
    return () => {
      stop()
      clearInterval(check)
      removeEventListener('resize', go)
    }
  }, [])
  return <div className="guests" aria-hidden>{guests.map((g) => <Cursor key={g.id} guest={g} />)}</div>
}

function Cursor({ guest }: { guest: Guest }) {
  const { id } = guest, hue = colour(id)
  const ref = useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    cursors.set(id, { el, x: 0, y: 0, set: false })
    el.toggleAttribute('data-away', !places.has(id))
    run(tick)
    return () => void cursors.delete(id)
  }, [id])
  return (
    <div ref={ref} className="guest" style={{ '--hue': hue } as React.CSSProperties}>
      <span>
        <svg width="22" height="24" viewBox="0 0 22 24" className="drop-shadow-[0_2px_3px_rgb(0_0_0/.25)]"><path d={ARROW} fill={hue} stroke="var(--node)" strokeWidth="1.6" /></svg>
        <Label name={called(guest)} hue={hue} className="absolute top-5 left-4" />
      </span>
    </div>
  )
}
