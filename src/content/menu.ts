import type { SceneName } from './pages'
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

/** The pages that are there to be played with. They are deeper than the menu goes, so they are named wherever work is listed. */
export const play = [
  { to: '/work/canvases/try', name: 'Try a canvas with 10,000 steps', text: 'Switch off what keeps it fast, and feel what each trick does.', scene: 'graph' },
  { to: '/work/canvases/react-flow', name: 'Watch the React Flow film', text: 'Stop it at any moment, and pick something up.', scene: 'drag' },
] as const satisfies { to: Path; name: string; text: string; scene: SceneName }[]
