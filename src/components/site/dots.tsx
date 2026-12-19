'use client'
import { useEffect, useRef } from 'react'
import { run, still } from '@/lib/canvas/loop'
import { onRipple, type Ripple } from '@/lib/canvas/ripple'

const GRID = 24
const LIFE = 0.95
/** As far as a ring gets, with its soft edge. */
const REACH = 420
/** Dots are drawn in this many shades, all dots of a shade at once. */
const SHADES = 6
type Wave = Ripple & { t: number }

/** The dotted paper behind everything. Dots near the pointer glow, and whatever lands sends a ring of its colour through them. */
export function Dots() {
  const near = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = near.current
    if (!el || !matchMedia('(hover: hover)').matches) return
    const inner = el.firstElementChild as HTMLElement
    const off = (v: number) => -(((v % GRID) + GRID) % GRID)
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const x = Math.round(e.pageX - 220), y = Math.round(e.pageY - 220)
      el.style.opacity = '1'
      el.style.transform = `translate(${x}px, ${y}px)`
      inner.style.transform = `translate(${off(x)}px, ${off(y)}px)`
    }
    const hide = () => (el.style.opacity = '0')
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    return () => {
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', hide)
    }
  }, [])

  useEffect(() => {
    const el = sheet.current
    const c = el?.getContext('2d')
    if (!el || !c) return
    let waves: Wave[] = []
    let top = 0, whole = false
    const tick = (dt: number) => {
      const q = Math.min(2, devicePixelRatio), w = document.documentElement.clientWidth, h = innerHeight
      if (el.width !== Math.round(w * q) || el.height !== Math.round(h * q)) {
        el.width = Math.round(w * q)
        el.height = Math.round(h * q)
        el.style.width = `${w}px`
        el.style.height = `${h}px`
      }
      // The sheet sits on the page, not on the window, so it scrolls with the dots it lights.
      const all = scrollY !== top || whole
      whole = false
      if (scrollY !== top) el.style.transform = `translateY(${(top = scrollY)}px)`
      c.setTransform(q, 0, 0, q, 0, 0)
      // Only what was drawn is wiped. Wiping the whole window every frame is slow without a graphics card.
      if (all) c.clearRect(0, 0, w, h)
      else for (const v of waves) c.clearRect(v.x - REACH, v.y - top - REACH, REACH * 2, REACH * 2)
      waves = waves.filter((v) => (v.t += dt / LIFE) < 1)
      for (const v of waves) draw(c, v, top, w, h)
      return waves.length > 0
    }
    return onRipple((r) => {
      if (still()) return
      waves.push({ ...r, t: 0 })
      if (waves.length > 8) whole = !!waves.shift()
      run(tick)
    })
  }, [])

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="dots" />
      <div ref={near} className="dots-near"><i /></div>
      <canvas ref={sheet} className="ripples" />
    </div>
  )
}

/** Lights the dots the ring is passing over. */
function draw(c: CanvasRenderingContext2D, v: Wave, top: number, w: number, h: number) {
  const front = 70 + 300 * (1 - (1 - v.t) ** 2.2), fade = (1 - v.t) * 0.9
  c.fillStyle = v.hue || 'gray'
  const from = (p: number) => Math.ceil((p - front - 46 - GRID / 2) / GRID) * GRID + GRID / 2
  const shades = Array.from({ length: SHADES }, () => new Path2D())
  for (let y = Math.max(from(v.y), Math.ceil((top - 12) / GRID) * GRID + 12); y < Math.min(v.y + front + 46, top + h); y += GRID) {
    for (let x = Math.max(from(v.x), 12); x < Math.min(v.x + front + 46, w); x += GRID) {
      const k = 1 - Math.abs(Math.hypot(x - v.x, y - v.y) - front + 20) / 46
      if (k <= 0) continue
      const path = shades[Math.min(SHADES - 1, Math.floor(k * SHADES))]!, r = 1.2 + k * 1.5
      path.moveTo(x + r, y - top)
      path.arc(x, y - top, r, 0, 7)
    }
  }
  shades.forEach((path, i) => {
    c.globalAlpha = ((i + 0.5) / SHADES) * fade
    c.fill(path)
  })
  c.globalAlpha = 1
}
