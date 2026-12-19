'use client'
import { useEffect, useRef } from 'react'
import { colour } from '@/lib/live/person'
import { away, point, useRoom } from '@/lib/live/room'
import { useTheme } from '@/lib/theme'
import { ARROW, Label } from './pointer'

/** The visitor's own cursor: an arrow in their colour, with their name behind it. */
export function Me() {
  const { me, name } = useRoom()
  const theme = useTheme()
  const ref = useRef<HTMLDivElement>(null)
  const hue = colour(me)

  useEffect(() => {
    const root = document.documentElement
    const { color, borderColor } = getComputedStyle(ref.current!)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="24" viewBox="0 0 22 24"><path d="${ARROW}" fill="${color}" stroke="${borderColor}" stroke-width="1.6"/></svg>`
    root.style.setProperty('--me', `url("data:image/svg+xml,${encodeURIComponent(svg)}") 2 2`)
    root.dataset.me = ''
    return () => void delete root.dataset.me
  }, [hue, theme])

  useEffect(() => {
    const el = ref.current!, quit = new AbortController(), { signal } = quit
    let mouse: { x: number; y: number } | null = null
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      mouse = { x: e.clientX, y: e.clientY }
      el.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 20}px)`
      // Out of the way of anything being clicked or typed into.
      el.toggleAttribute('data-on', !(e.target instanceof Element && e.target.closest('a, button, input, textarea, [role="dialog"], nav')))
      point(e.clientX, e.clientY)
    }, { signal, passive: true })
    addEventListener('pointerdown', (e) => {
      if (!(e.target instanceof Element && e.target.closest('[role="dialog"], nav'))) point(e.clientX, e.clientY, true)
    }, { signal, passive: true })
    document.documentElement.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return
      el.removeAttribute('data-on')
      mouse = null
      away()
    }, { signal })
    // A finger leaves no pointer to follow, so others see the middle of what is being read.
    const touch = matchMedia('(hover: none)')
    let timer = 0
    const read = () => {
      if (touch.matches) return point(innerWidth * 0.7, innerHeight * 0.45)
      // The wheel moves the page under a mouse that stays still, and that changes what it points at.
      if (mouse) point(mouse.x, mouse.y)
    }
    const scrolled = () => {
      if (timer) return
      timer = window.setTimeout(() => {
        timer = 0
        read()
      }, 140)
    }
    // Someone who has only just arrived on a phone hasn't scrolled yet, but is there.
    const arrived = setTimeout(read, 1500)
    addEventListener('scroll', scrolled, { signal, passive: true })
    return () => {
      clearTimeout(timer)
      clearTimeout(arrived)
      quit.abort()
    }
  }, [])

  return <div ref={ref} className="me" style={{ color: hue, borderColor: 'var(--node)' }} aria-hidden><Label name={name ?? 'You'} hue={hue} /></div>
}
