'use client'
import { useEffect } from 'react'
import { site } from '@/content/site'
import { count } from '@/lib/count'

/** The links worth counting, wherever they are on the site. */
function tally(e: MouseEvent) {
  const to = e.target instanceof Element && e.target.closest('a')?.getAttribute('href')
  if (!to) return
  if (to === site.cv) count('cv')
  else if (to === `mailto:${site.email}`) count('email')
  else if (to === site.store) count('store', { store: 'chrome' })
  else if (to === site.firefox) count('store', { store: 'firefox' })
}

/** Tells the boot script that the page woke up. If it never does, the cards are shown as a plain page instead. */
export function Ready() {
  useEffect(() => {
    ;(window as { __ready?: boolean }).__ready = true
    addEventListener('click', tally)
    return () => removeEventListener('click', tally)
  }, [])
  return null
}
