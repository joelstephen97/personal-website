'use client'
import { useEffect } from 'react'
import { site } from '@/content/site'
import { count } from '@/lib/count'
import { credit } from '@/lib/quote'
import { tint } from '@/lib/theme'

/** The links worth counting, wherever they are on the site. */
function tally(e: MouseEvent) {
  const to = e.target instanceof Element && e.target.closest('a')?.getAttribute('href')
  if (!to) return
  if (to === site.cv) count('cv')
  else if (to === `mailto:${site.email}`) count('email')
  else if (to === site.store) count('store chrome')
  else if (to === site.firefox) count('store firefox')
}

/** Tells the boot script that the page woke up. If it never does, the cards are shown as a plain page instead. */
export function Ready() {
  useEffect(() => {
    ;(window as { __ready?: boolean }).__ready = true
    tint()
    addEventListener('click', tally)
    document.addEventListener('copy', credit)
    return () => {
      removeEventListener('click', tally)
      document.removeEventListener('copy', credit)
    }
  }, [])
  return null
}
