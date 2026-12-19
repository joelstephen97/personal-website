'use client'
import { useCallback, useEffect, useRef } from 'react'
import { sections } from '@/content/site'
import { run, still } from '@/lib/canvas/loop'
import { rippleAt } from '@/lib/canvas/ripple'
import { edge, row } from '@/lib/live/edge'
import { called, colour } from '@/lib/live/person'
import { pace, type Guest } from '@/lib/live/protocol'
import { crowd, places, start, useRoom, watch } from '@/lib/live/room'
import { ARROW, Label } from './pointer'

type Moving = { el: HTMLElement; pin: HTMLElement; x: number; y: number; set: boolean; off: boolean }
const cursors = new Map<number, Moving>()
/** The pins that say how many more there are, above and below. */
const extra: Partial<Record<'up' | 'down', HTMLElement>> = {}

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
  const pins = measure(all, wide, high)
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
  point(pins)
  return busy
}

type Pin = { c: Moving; w: number; far: number } & ReturnType<typeof edge>
/** Everyone who is off the screen, the nearest first on each side. */
function measure(all: (readonly [Moving, { x: number; y: number } | null])[], wide: number, high: number) {
  const small = wide < 1200
  // On a small screen the bar with the sections sits along the bottom.
  const frame = { l: 12, t: 12, r: wide - 12, b: high - (small ? 80 : 14) }
  const out: Pin[] = []
  for (const [c, to] of all) {
    if (!to || (to.x >= 0 && to.x <= wide && to.y >= 0 && to.y <= high)) continue
    const at = edge(to, frame)
    out.push({ c, ...at, w: c.pin.offsetWidth, far: Math.hypot(to.x - at.x, to.y - at.y) })
  }
  return { frame, small, out: out.sort((a, b) => a.far - b.far) }
}

/** Someone who is off the screen gets a pin at its edge, with an arrow towards them. */
function point({ frame, small, out }: ReturnType<typeof measure>) {
  const shown = new Set<Moving>()
  const put = (el: HTMLElement, x: number, y: number) => {
    // A new pin appears in its place. One that is already there slides.
    el.toggleAttribute('data-glide', el.hasAttribute('data-on'))
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
    el.setAttribute('data-on', '')
  }
  for (const side of ['up', 'level', 'down'] as const) {
    const here = out.filter((p) => p.side === side)
    const near = here.slice(0, small ? 2 : 5), more = here.length - near.length
    const tail = side === 'level' ? undefined : extra[side]
    const room = more && tail ? 92 : 0
    const xs = side === 'level' ? near.map((p) => Math.max(frame.l, Math.min(p.x - p.w / 2, frame.r - p.w))) : row(near, frame.l, frame.r - room)
    near.forEach((p, i) => {
      shown.add(p.c)
      p.c.pin.style.setProperty('--turn', `${p.turn.toFixed(3)}rad`)
      put(p.c.pin, xs[i]!, side === 'down' ? frame.b - PIN : side === 'up' ? frame.t : Math.min(p.y, frame.b - PIN))
    })
    if (!tail) continue
    if (more) {
      tail.textContent = `${more} more`
      put(tail, Math.max(...near.map((p, i) => xs[i]! + p.w)) + 8, side === 'down' ? frame.b - PIN : frame.t)
    } else tail.removeAttribute('data-on')
  }
  for (const c of cursors.values()) if (!shown.has(c)) c.pin.removeAttribute('data-on')
}
const PIN = 32

/** Takes the visitor to someone. */
function visit(id: number) {
  const to = target(id, new Map())
  if (to) scrollTo({ top: to.y + scrollY - innerHeight / 2, behavior: still() ? 'auto' : 'smooth' })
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
  // Hidden from screen readers, which get the same people and places, with links, from the list in the header.
  return (
    <div className="guests" aria-hidden>
      {guests.map((g) => <Cursor key={g.id} guest={g} />)}
      {guests.length > 2 && (['up', 'down'] as const).map((side) => <span key={side} ref={(el) => { if (el) extra[side] = el; return () => void delete extra[side] }} className="pin px-3" />)}
    </div>
  )
}

function Cursor({ guest }: { guest: Guest }) {
  const { id } = guest, hue = colour(id)
  const pin = useRef<HTMLButtonElement>(null)
  const ref = useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    cursors.set(id, { el, pin: pin.current!, x: 0, y: 0, set: false, off: false })
    el.toggleAttribute('data-away', !places.has(id))
    run(tick)
    return () => void cursors.delete(id)
  }, [id])
  const at = sections.find((s) => s.id === guest.at?.s)?.name
  return (
    <>
      <button ref={pin} type="button" tabIndex={-1} onClick={() => visit(id)} className="pin pr-3 pl-1" style={{ '--hue': hue } as React.CSSProperties}>
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-(--hue) text-on">
          <svg viewBox="0 0 16 16" className="size-4 rotate-(--turn)" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" /></svg>
        </span>
        <bdi className="max-w-36 truncate">{called(guest)}</bdi>
        {at && <span className="font-[500] text-muted-foreground max-sm:hidden">at {at}</span>}
      </button>
      <div ref={ref} className="guest" style={{ '--hue': hue } as React.CSSProperties}>
        <span>
          <svg width="22" height="24" viewBox="0 0 22 24" className="drop-shadow-[0_2px_3px_rgb(0_0_0/.25)]"><path d={ARROW} fill={hue} stroke="var(--node)" strokeWidth="1.6" /></svg>
          <Label name={called(guest)} hue={hue} className="absolute top-5 left-4" />
        </span>
      </div>
    </>
  )
}
