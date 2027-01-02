/**
 * The site as a tree: what sits where, and what each page is called. The menu, the breadcrumbs, the footer, the links at the end of a page and the tests all read this one list.
 * It holds names and colours only, so the menu can use it without bringing every page's text along.
 */
export const tree = {
  '/': { name: 'Home', hue: 'var(--ink)', up: null },
  '/work': { name: 'Work', hue: 'var(--ai)', up: '/' },
  '/work/process-discovery': { name: 'Process Discovery', hue: 'var(--pd)', up: '/work' },
  '/work/software-factory': { name: 'Software Factory', hue: 'var(--sf)', up: '/work' },
  '/work/canvases': { name: 'Opus canvases', hue: 'var(--wc)', up: '/work' },
  '/work/canvases/try': { name: 'Try a canvas', hue: 'var(--wc)', up: '/work/canvases' },
  '/work/canvases/react-flow': { name: 'React Flow film', hue: 'var(--wc)', up: '/work/canvases' },
  '/work/flower-trade-app': { name: 'Flower trade app', hue: 'var(--sf)', up: '/work' },
  '/scamshield': { name: 'ScamShield', hue: 'var(--ss)', up: '/work' },
  '/work/configuration-portal': { name: 'Configuration portal', hue: 'var(--violet)', up: '/work' },
  '/work/own-projects': { name: 'Things I build for myself', hue: 'var(--ai)', up: '/work' },
  '/experience': { name: 'Experience', hue: 'var(--person)', up: '/' },
  '/abu-dhabi': { name: 'Map of Abu Dhabi and Dubai', hue: 'var(--person)', up: '/experience' },
  '/writing': { name: 'Writing', hue: 'var(--violet)', up: '/' },
  '/writing/nextjs-multi-zones': { name: 'What Next.js Multi-Zones really cost', hue: 'var(--ai)', up: '/writing' },
  '/writing/one-rename': { name: 'One rename, 2,000 renders', hue: 'var(--pd)', up: '/writing' },
  '/writing/dead-websocket': { name: 'The WebSocket that was open and dead', hue: 'var(--ss)', up: '/writing' },
  '/writing/who-owns-undo': { name: 'Who owns undo?', hue: 'var(--pd)', up: '/writing' },
  '/writing/draw-10000-steps': { name: 'How to draw 10,000 connected steps', hue: 'var(--wc)', up: '/writing' },
  '/writing/fast-react-canvas': { name: 'How to make a React canvas fast', hue: 'var(--wc)', up: '/writing' },
  '/writing/live-cursors': { name: 'Live cursors for 1,000 visitors', hue: 'var(--ss)', up: '/writing' },
} as const satisfies Record<string, { name: string; hue: string; up: string | null }>

export type Path = keyof typeof tree
export const paths = Object.keys(tree) as Path[]
/** The parts of the site, in the order they have everywhere. Contact comes after them, at the end of every page. */
export const parts = ['/', '/work', '/experience', '/writing'] as const satisfies Path[]
export const isPath = (p: string): p is Path => Object.hasOwn(tree, p)
export const nameOf = (p: Path): string => tree[p].name
export const hueOf = (p: Path): string => tree[p].hue
export const inside = (p: Path) => paths.filter((x) => tree[x].up === p)
/** From home down to this page. */
export const way = (p: Path): Path[] => (tree[p].up ? [...way(tree[p].up as Path), p] : [p])
/** The part of the site an address belongs to. Null for an address that doesn't exist. */
export const partOf = (p: string) => (isPath(p) ? (way(p)[1] ?? '/') : null)
/** The next page in the same part, and round to the first again. */
const after = (p: Path) => {
  const all = inside(tree[p].up as Path)
  return all[(all.indexOf(p) + 1) % all.length]!
}

/** Where each project is told on the experience page. */
export const jobOf: Partial<Record<Path, { name: string; id: string }>> = {
  '/work/process-discovery': { name: 'Opus', id: 'process-discovery' },
  '/work/software-factory': { name: 'Opus', id: 'software-factory' },
  '/work/canvases': { name: 'Opus', id: 'canvases' },
  '/work/flower-trade-app': { name: 'Otani Trading', id: 'otani-senior' },
  '/scamshield': { name: 'My own projects', id: 'scamshield' },
  '/work/configuration-portal': { name: 'Opus', id: 'configuration-portal' },
  '/work/own-projects': { name: 'My own projects', id: 'more-projects' },
}
/** The project an article grew out of. */
const about: Partial<Record<Path, Path>> = { '/writing/nextjs-multi-zones': '/experience', '/writing/one-rename': '/work/process-discovery', '/writing/dead-websocket': '/work/process-discovery', '/writing/who-owns-undo': '/work/process-discovery', '/writing/draw-10000-steps': '/work/canvases/try', '/writing/fast-react-canvas': '/work/canvases', '/writing/live-cursors': '/work/process-discovery' }

export type Step = { to: string; name: string; as: string; kind: 'up' | 'side' | 'down' }
const step = (to: Path, as: string, kind: Step['kind']): Step => ({ to, name: nameOf(to), as, kind })
/** The links at the end of a page. The same kind of page always ends the same way. */
export function steps(p: Path): Step[] {
  const job = jobOf[p], project = about[p]
  if (job) return [step('/work', 'Back to', 'up'), { to: `/experience#${job.id}`, name: job.name, as: 'In my experience', kind: 'side' }, step(after(p), 'Next project', 'side')]
  if (project) return [step('/writing', 'Back to', 'up'), step(project, project === '/experience' ? 'Where I used this' : 'From my work', 'side'), step(after(p), 'Next article', 'side')]
  if (p === '/work/canvases/react-flow') return [step('/work/canvases', 'Back to', 'up'), step('/work/canvases/try', 'Without a library', 'side'), step('/writing/fast-react-canvas', 'Read next', 'side')]
  if (p === '/work/canvases/try') return [step('/work/canvases', 'Back to', 'up'), step('/writing/draw-10000-steps', 'How it works', 'side'), step('/work/canvases/react-flow', 'With a library', 'side')]
  if (p === '/work') return [step('/experience', 'Next', 'side')]
  if (p === '/experience') return [step('/abu-dhabi', 'See where, on the', 'down'), step('/work', 'The projects in', 'side'), step('/writing', 'Next', 'side')]
  if (p === '/abu-dhabi') return [step('/experience', 'Back to', 'up')]
  return p === '/writing' ? [step('/work', 'What it is based on', 'side')] : []
}
