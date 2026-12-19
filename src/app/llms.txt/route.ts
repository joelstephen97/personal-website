import { parts } from '@/content/skills'
import { site } from '@/content/site'
import { jobs, more, opus, shield } from '@/content/work'

/** The whole site as plain text, for AI assistants. Built from the same content as the page. */
export const dynamic = 'force-static'

const text = `# ${site.name}

> ${site.role}, ${site.city}. ${site.intro}

Opus was formerly called AppliedAI. Opus Impact Award 2026, a team award for Process Discovery.

## Opus
${opus.map((b) => `\n### ${b.title}: ${b.by}\n${b.text}\n${b.leaves.map((l) => `- ${l.title}: ${l.text} (${l.tags.join(', ')})`).join('\n')}`).join('\n')}

## Career

${jobs.toReversed().map((j) => `- ${j.title}, ${j.by}, ${j.when}: ${j.points.join('. ')}. (${j.tags.join(', ')})`).join('\n')}

## ScamShield

A browser extension that spots scam pages on your own device. Code: ${site.scamshield}
${shield.map((s) => `- ${s.title}: ${s.text}`).join('\n')}

## Skills

${parts.map((p) => `- ${p.title}: ${p.tools.join(', ')}`).join('\n')}

## More

${more.map((m) => `- ${m.title} (${m.by}): ${m.text}`).join('\n')}

## Links

- [CV](${site.url}${site.cv})
- [GitHub, own projects](${site.github})
- [GitHub, work at Opus](${site.work})
- [LinkedIn](${site.linkedin})
- [Email](mailto:${site.email})
`
export const GET = () => new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
