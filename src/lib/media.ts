'use client'
import { useSyncExternalStore } from 'react'

/** Whether a media query is true. On the server it never is. */
export const useMedia = (query: string) => useSyncExternalStore((f) => {
  const m = matchMedia(query)
  m.addEventListener('change', f)
  return () => m.removeEventListener('change', f)
}, () => matchMedia(query).matches, () => false)
export const PHONE = '(width < 48rem)'
