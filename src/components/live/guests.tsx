'use client'
import { useCallback, useEffect } from 'react'
import { run, still } from '@/lib/canvas/loop'
import { rippleAt } from '@/lib/canvas/ripple'
import { called, colour } from '@/lib/live/person'
import { pace, type Guest } from '@/lib/live/protocol'
import { crowd, places, start, useRoom, watch } from '@/lib/live/room'
import { ARROW, Label } from './pointer'

type Moving = { el: HTMLElement; x: number; y: number; set: boolean; off: boolean }
const cursors = new Map<number, Moving>()

/** Cards are found once and then remembered. */
const found = new Map<string, Element>()
function find(key: string, s: string, c?: string) {
  const known = found.get(key)
  if (known?.isConnected) return known
  const section = document.getElementById(s)
  const el = (c && section?.querySelector(`[data-card="${CSS.escape(c)}"]`)) || section
  if (el) found.set(key, el)
  return el
}

/** The same card may be somewhere else on this screen, so each place is looked up where it is now. */
function target(id: number, boxes: Map<string, DOMRect>) {
  const at = places.get(id)
  if (!at) return null
  const key = `${at.s}/${at.c ?? ''}`
  let r = boxes.get(key)
  if (!r) {
    const el = find(key, at.s, at.c)
    if (!el) return null
    r = el.getBoundingClientRect()
    boxes.set(key, r)
  }
  return { x: r.left + r.width * at.x, y: r.top + r.height * at.y }
}

/** Seconds per frame lately. A device that can't keep up moves the cursors every other frame instead. */
let slow = 0.016, odd = false, owed = 0
function tick(frame: number) {
  slow += (frame - slow) * 0.05
  odd = !odd
  owed += frame
  if (slow > 0.022 && odd) return true
  const dt = owed
  owed = 0
  // Measure everything first, then move everything. Mixing the two makes the browser lay the page out again for each cursor.
  const boxes = new Map<string, DOMRect>(), top = scrollY, left = scrollX, high = innerHeight, wide = innerWidth
  const all = [...cursors].map(([id, c]) => [c, target(id, boxes)] as const)
  const rate = Math.min(17, 2600 / pace(crowd()))
  let busy = false
  for (const [c, to] of all) {
    const off = !to || to.y < -60 || to.y > high + 60 || to.x < -200 || to.x > wide + 60
    if (off !== c.off) {
      c.off = off
      c.el.style.display = off ? 'none' : ''
    }
    if (off || !to) {
      c.set = false
      continue
    }
    const x = to.x + left, y = to.y + top, dx = x - c.x, dy = y - c.y
    // Someone who wasn't on screen a moment ago appears where they are.
    const k = !c.set || still() ? 1 : 1 - Math.exp(-dt * rate)
    c.set = true
    c.x += dx * k
    c.y += dy * k
    c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`
    if (Math.abs(x - c.x) + Math.abs(y - c.y) > 0.4) busy = true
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
      const to = kind === 'tap' && c && !c.off && target(id, new Map())
      if (c && to) {
        c.el.dataset.press = ''
        setTimeout(() => delete c.el.dataset.press, 160)
        rippleAt({ x: to.x + scrollX, y: to.y + scrollY, hue: getComputedStyle(c.el).getPropertyValue('--hue').trim() })
      }
      go()
    })
    // Cards can move without their guest moving, after a resize or a tidy up.
    const check = setInterval(() => cursors.size && go(), 700)
    addEventListener('resize', go)
    addEventListener('scroll', go, { passive: true })
    return () => {
      stop()
      clearInterval(check)
      removeEventListener('resize', go)
      removeEventListener('scroll', go)
      found.clear()
    }
  }, [])
  return <div className="guests" aria-hidden>{guests.map((g) => <Cursor key={g.id} guest={g} />)}</div>
}

function Cursor({ guest }: { guest: Guest }) {
  const { id } = guest, hue = colour(id)
  const ref = useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    cursors.set(id, { el, x: 0, y: 0, set: false, off: false })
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
