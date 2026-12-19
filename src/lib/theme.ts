import { flushSync } from 'react-dom'
import { useSyncExternalStore } from 'react'
import { KEY } from './boot'

export type Theme = 'light' | 'dark'
const listeners = new Set<() => void>()

const read = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')
export const useTheme = () => useSyncExternalStore((f) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}, read, () => 'light' as Theme)

/** The new theme opens as a circle from wherever it was asked for. */
export function toggleTheme(from: { x: number; y: number }) {
  const next: Theme = read() === 'dark' ? 'light' : 'dark'
  const set = () => {
    document.documentElement.classList.toggle('dark', next === 'dark')
    flushSync(() => listeners.forEach((f) => f()))
  }
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // Private windows may refuse. The theme still changes for this visit.
  }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return set()
  const r = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y))
  const at = `at ${from.x}px ${from.y}px`
  void document.startViewTransition(set).ready.then(() => {
    document.documentElement.animate({ clipPath: [`circle(0 ${at})`, `circle(${r}px ${at})`] }, { duration: 620, easing: 'cubic-bezier(.4, 0, .1, 1)', pseudoElement: '::view-transition-new(root)' })
  })
}
