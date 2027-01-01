import { flushSync } from 'react-dom'
import { useSyncExternalStore } from 'react'
import { bar, KEY } from './boot'

export type Theme = 'light' | 'dark'
const listeners = new Set<() => void>()

const read = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')
export const useTheme = () => useSyncExternalStore((f) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}, read, () => 'light' as Theme)

/** The browser picks its bar from the system's theme. The visitor's own choice comes first. */
export const tint = () => document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => (m.content = bar[read()]))

/**
 * Changes the colours of the live page, all in one frame.
 * No view transition here: it shows a picture of the old page, which stays put while someone scrolls and goes soft on most screens.
 */
export function toggleTheme() {
  const root = document.documentElement
  const next: Theme = read() === 'dark' ? 'light' : 'dark'
  root.dataset.swap = ''
  root.classList.toggle('dark', next === 'dark')
  flushSync(() => listeners.forEach((f) => f()))
  tint()
  // Reading a style makes the browser settle the new colours now, while fading is off.
  void getComputedStyle(root).opacity
  delete root.dataset.swap
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // Private windows may refuse. The theme still changes for this visit.
  }
}
