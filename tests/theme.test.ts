import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { toggleTheme } from '@/lib/theme'

const has = new Set<string>()
const photo = vi.fn(() => ({ ready: Promise.resolve() }))
const bars = [{ content: '' }, { content: '' }]
let during: boolean | undefined

beforeEach(() => {
  has.clear()
  photo.mockClear()
  during = undefined
  const root = {
    dataset: {} as Record<string, string>,
    classList: { contains: (c: string) => has.has(c), toggle: (c: string, on: boolean) => void (on ? has.add(c) : has.delete(c)) },
    animate: vi.fn(),
  }
  vi.stubGlobal('document', { documentElement: root, startViewTransition: photo, querySelectorAll: () => bars })
  vi.stubGlobal('localStorage', { setItem: vi.fn() })
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal('getComputedStyle', () => {
    during = 'swap' in root.dataset
    return { opacity: '1' }
  })
})
afterEach(() => vi.unstubAllGlobals())

// A picture of the page stands still while the page itself scrolls, and is soft on any screen that isn't at 100%. Both look like a jump.
test('changes the theme on the live page, never on a picture of it', () => {
  toggleTheme()
  expect(has.has('dark')).toBe(true)
  toggleTheme()
  expect(has.has('dark')).toBe(false)
  expect(photo).not.toHaveBeenCalled()
})

test('changes every colour at once, and then lets things fade again', () => {
  toggleTheme()
  expect(during).toBe(true)
  expect(document.documentElement.dataset).not.toHaveProperty('swap')
})

test('remembers the choice, and the bar of a phone browser follows it', () => {
  toggleTheme()
  expect(localStorage.setItem).toHaveBeenCalledWith('theme', 'dark')
  expect(bars.map((b) => b.content)).toEqual(['#0c121f', '#0c121f'])
  toggleTheme()
  expect(bars.map((b) => b.content)).toEqual(['#eceff5', '#eceff5'])
})
