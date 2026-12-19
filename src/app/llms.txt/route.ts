import { pages } from '@/content/pages'
import { site } from '@/content/site'

/** A short guide for AI assistants, in the llms.txt format: who this is, and where to read more. */
export const dynamic = 'force-static'

const text = `# ${site.name}

> ${site.role} in ${site.city}. ${site.intro}

Opus was formerly called AppliedAI.

## Pages

- [${site.name}](${site.url}): The home page, with the whole career on one canvas.
${pages.map((p) => `- [${p.name}](${site.url}${p.path}): ${p.description}`).join('\n')}

## Links

- [CV, as a PDF](${site.url}${site.cv})
- [GitHub, own projects](${site.github})
- [GitHub, work at Opus](${site.work})
- [LinkedIn](${site.linkedin})
- [ScamShield on the Chrome Web Store](${site.store})
- [Email](mailto:${site.email})

## Optional

- [Everything as one text file](${site.url}/llms-full.txt)
`
export const GET = () => new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
