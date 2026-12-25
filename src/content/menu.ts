import type { Path } from './tree'

/** What the Work menu says about each project. Short, and apart from the pages, because the menu is part of every first load. */
export const lines = {
  '/work/process-discovery': 'An AI chat beside a shared process map',
  '/work/software-factory': 'A ticket goes in, a pull request comes out',
  '/work/canvases': 'Large canvases that stay fast',
  '/work/flower-trade-app': 'Flower quality, checked from a photo',
  '/scamshield': 'Spots scam pages on your own device',
  '/work/configuration-portal': 'Every setting of every service, in one place',
  '/work/own-projects': 'Music, Android and tools of my own',
} as const satisfies Partial<Record<Path, string>>
