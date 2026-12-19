import { pages } from '@/content/pages'
import { parts } from '@/content/skills'
import { site } from '@/content/site'
import { more } from '@/content/work'

/** Every page as one text file, built from the same content. */
export const dynamic = 'force-static'
const full = (t: string) => t.replace(/\]\(\//g, `](${site.url}/`)

const text = `# ${site.name}

> ${site.role} in ${site.city}. ${site.intro}

${pages.filter((p) => p.kind !== 'hub' && p.blocks.length).map((p) => `## ${p.heading}

${site.url}${p.path}

${p.lead}

${p.blocks.map((b) => `### ${b.title}${[b.by, b.place, b.when].some(Boolean) ? ` (${[b.by, b.place, b.when].filter(Boolean).join(', ')})` : ''}\n\n${[...b.text, ...(b.code ? [`\`\`\`ts\n${b.code}\n\`\`\``] : []), ...(b.after ?? []), ...(b.parts ?? []).map((x) => `#### ${x.title}${[x.by, x.when].some(Boolean) ? ` (${[x.by, x.when].filter(Boolean).join(', ')})` : ''}\n\n${[...x.points, ...(x.tools ? [`Tools: ${x.tools.join(', ')}`] : [])].map((t) => `- ${t}`).join('\n')}`)].join('\n\n')}${b.tools ? `\n\nTools: ${b.tools.join(', ')}` : ''}`).join('\n\n')}${p.questions ? `\n\n${p.questions.map((q) => `### ${q.q}\n\n${q.a}`).join('\n\n')}` : ''}`).join('\n\n')}

## Skills

${parts.map((p) => `- ${p.title}: ${p.tools.join(', ')}`).join('\n')}

## More

${more.map((m) => `- ${m.title} (${m.by}): ${m.text}`).join('\n')}
`
export const GET = () => new Response(full(text), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
