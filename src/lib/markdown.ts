import { addresses, entriesOf, page, pages, PUBLISHED, type Block, type Page, type Part } from '@/content/pages'
import { parts } from '@/content/skills'
import { site } from '@/content/site'
import { more } from '@/content/work'

/** The pages as Markdown, built from the same content as the HTML. For AI assistants, which read it more easily. */
const full = (t: string) => t.replace(/\]\(\//g, `](${site.url}/`)
const list = (items: string[]) => items.map((t) => `- ${t}`).join('\n')
const note = (...items: (string | undefined)[]) => (items.some(Boolean) ? ` (${items.filter(Boolean).join(', ')})` : '')

const part = (x: Part) => `#### ${x.title}${note(x.by, x.when)}\n\n${list([...x.points, ...(x.tools ? [`Tools: ${x.tools.join(', ')}`] : [])])}`
const block = (b: Block) => [
  `### ${b.title}${note(b.by, b.place, b.when)}`, ...b.text, ...(b.code ? [`\`\`\`ts\n${b.code}\n\`\`\``] : []), ...(b.table ? [[b.table.head, b.table.head.map(() => '---'), ...b.table.rows].map((r) => `| ${r.join(' | ')} |`).join('\n'), b.table.note] : []), ...(b.after ?? []), ...(b.flow ? [`${b.flow.name}:`, b.flow.steps.map((s, i) => `${i + 1}. ${s.title}. ${s.text}`).join('\n')] : []),
  ...(b.parts ?? []).map(part), ...(b.tools ? [`Tools: ${b.tools.join(', ')}`] : []),
].join('\n\n')
/** What a page says under its heading. */
const body = (p: Page) => [p.lead, ...p.blocks.map(block), ...(p.questions ?? []).map((q) => `### ${q.q}\n\n${q.a}`)]

const intro = `# ${site.name}\n\n> ${site.role} in ${site.city}. ${site.intro}`
const skills = `## Skills\n\n${list(parts.map((p) => `${p.title}: ${p.tools.join(', ')}`))}`
const others = `## More\n\n${list(more.map((m) => `${m.title} (${m.by}): ${m.text}`))}`
export const listed = list([`[${site.name}](${site.url}): The home page, with the whole career on one canvas.`, ...pages.map((p) => `[${p.name}](${site.url}${p.path}): ${p.description}`)])
/** The same list, leading to the Markdown. */
export const listedMd = list([`[${site.name}](${site.url}/index.md): The home page, with the whole career on one canvas.`, ...pages.filter((p) => !p.path.startsWith('/writing/')).map((p) => `[${p.name}](${site.url}${p.path}.md): ${p.description}`)])
export const links = list([
  `[CV, as a PDF](${site.url}${site.cv})`, `[GitHub, own projects](${site.github})`, `[GitHub, work at Opus](${site.work})`, `[LinkedIn](${site.linkedin})`,
  `[ScamShield on the Chrome Web Store](${site.store})`, `[Email](mailto:${site.email})`,
])

export const everything = () => full([intro, ...pages.filter((p) => p.kind !== 'hub' && p.blocks.length).flatMap((p) => [`## ${p.heading}`, `${site.url}${p.path}`, ...body(p)]), skills, others].join('\n\n') + '\n')

const home = () => [intro, 'Opus was formerly called AppliedAI.', `## Pages\n\n${listed}`, skills, others, `## Links\n\n${links}`]
const inner = (p: Page) => [
  `# ${p.heading}`, `${site.url}${p.path}`, ...(p.path.startsWith('/writing/') ? [`By ${site.name}. Published ${p.published ?? PUBLISHED}, updated ${p.updated}.`] : []), ...body(p),
  ...entriesOf(p).map((e) => `## ${e.to ? `[${e.title}](${e.to})` : e.title}${note(e.by)}\n\n${e.text}`),
  `---\n\nBy [${site.name}](${site.url}), ${site.role} in ${site.city}. All pages: ${site.url}/llms.txt`,
]
/** One page, or nothing when there is no such address. */
export function markdown(path: string) {
  const p = page(path)
  if (path !== '/' && !p) return
  return full((p ? inner(p) : home()).join('\n\n') + '\n')
}
export const missing = `# Page not found\n\nThere is no page at this address on ${site.url}. These are all ${addresses.length} pages:\n\n${listed}\n\nThe same list is in ${site.url}/sitemap.xml and ${site.url}/llms.txt.\n`
