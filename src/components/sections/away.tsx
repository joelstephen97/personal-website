'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, type MouseEvent } from 'react'
import { Globe } from 'lucide-react'
import { site } from '@/content/site'
import { still } from '@/lib/canvas/loop'

/** Leaves for the map. Everything on the page flies off the paper first, and the paper then becomes the earth. */
export function Away() {
  const router = useRouter()
  const ref = useRef<HTMLAnchorElement>(null)
  // The other page, or this one shown again by the back button, starts clean.
  useEffect(() => {
    const clean = () => delete document.documentElement.dataset.leaving
    addEventListener('pageshow', clean)
    return () => {
      removeEventListener('pageshow', clean)
      clean()
    }
  }, [])
  const go = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || still()) return
    e.preventDefault()
    const { left, top } = ref.current!.getBoundingClientRect()
    for (const el of document.querySelectorAll<HTMLElement>('#top .node, #top [data-off]')) {
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2 - left, y = r.top + r.height / 2 - top, far = Math.hypot(x, y) || 1
      el.style.setProperty('--ox', `${((x / far) * 60).toFixed(0)}vw`)
      el.style.setProperty('--oy', `${((y / far) * 60).toFixed(0)}vh`)
      el.style.setProperty('--wait', `${Math.min(0.22, far / 5000).toFixed(3)}s`)
    }
    document.documentElement.dataset.leaving = ''
    setTimeout(() => router.push('/abu-dhabi', { transitionTypes: ['space'] }), 560)
  }
  return (
    <Link ref={ref} href="/abu-dhabi" onClick={go} aria-label={`${site.city}. See it on the globe`} className="group flex min-h-11 items-center gap-1.5 text-[.96875rem] font-[580]">
      <span className="grid size-7 place-items-center rounded-full bg-[color-mix(in_oklab,var(--person)_16%,transparent)] transition-[scale] duration-500 ease-(--spring) group-hover:scale-115"><Globe className="size-4 text-person transition-[rotate] duration-700 ease-(--spring) group-hover:rotate-[60deg]" aria-hidden /></span>
      <span className="link">{site.city}</span>
    </Link>
  )
}
