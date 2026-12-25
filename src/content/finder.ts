import type { Place } from '@/lib/find'
import { idOf, pages } from './pages'
import { site } from './site'
import { basics, tools } from './skills'
import { nameOf } from './tree'

/** Everything quick search knows, built from the pages themselves. It loads when search is first opened. */
const pageAt: Place[] = [
  { name: 'Home', by: 'My work at a glance', to: '/', kind: 'Pages', hue: 'var(--ink)' },
  ...pages.map((p): Place => ({ name: p.name, by: p.root.by, to: p.path, kind: 'Pages', hue: p.hue, also: `${p.heading} ${p.root.text}` })),
]
const parts: Place[] = pages.flatMap((p) => p.blocks.flatMap((b) => [
  { name: b.title, by: p.name, to: `${p.path}#${idOf(b)}`, kind: 'In the pages', hue: p.hue, also: [b.by, b.place, ...(b.tools ?? [])].filter(Boolean).join(' ') } satisfies Place,
  ...(b.id === 'skills' ? [] : b.parts ?? []).map((x): Place => ({ name: x.title, by: `${b.title}, ${p.name}`, to: `${p.path}#${x.id}`, kind: 'In the pages', hue: p.hue, also: (x.tools ?? []).join(' ') })),
]))
const skills: Place[] = Object.entries({ ...tools, ...basics }).map(([name, k]) => ({ name, by: k.where, to: 'to' in k && k.to ? k.to : '/experience#skills', kind: 'Skills', hue: 'var(--ai)' }))
const touch: Place[] = [
  { name: 'Download my CV', by: 'PDF', to: site.cv, kind: 'Get in touch', also: 'resume curriculum vitae' },
  { name: 'Email me', by: site.email, to: `mailto:${site.email}`, kind: 'Get in touch', also: 'contact hire hiring message' },
  { name: 'LinkedIn', by: 'joelthomasstephen', to: site.linkedin, kind: 'Get in touch', also: 'contact profile' },
  { name: 'GitHub', by: 'joelstephen97, my own projects', to: site.github, kind: 'Get in touch', also: 'code repositories' },
]
const numbers: Place = { name: 'My work in numbers', by: 'Experience', to: '/experience#record', kind: 'In the pages', hue: 'var(--person)', also: 'pull requests commits record months statistics reviews' }
export const places: Place[] = [numbers, ...pageAt, ...touch, ...skills, ...parts]
/** Shown before anything is typed. */
export const first: Place[] = [...touch.slice(0, 2), ...pageAt.filter((p) => ['/work/process-discovery', '/work/canvases', '/work/canvases/try', '/scamshield', '/experience'].includes(p.to)).map((p) => ({ ...p, name: p.to === '/' ? p.name : nameOf(p.to as never) }))]
