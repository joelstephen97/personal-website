import { site } from '@/content/site'
import { hue, projects } from '@/content/work'
import { share } from '@/lib/og'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = `${site.name}, ${site.role}, as a canvas of connected projects`

export default () => share({
  lines: ['Joel', 'Stephen'], big: 132, under: site.role, hue: hue.joel,
  text: 'I build canvases where people and AI work on the same thing at the same time.',
  cards: projects.map((p) => ({ title: p.title, by: p.by, hue: hue[p.id] })),
})
