import { articles, page, PUBLISHED } from '@/content/pages'
import { site } from '@/content/site'

/** The articles as a feed, for anyone who reads with one. It is written when the site is built. */
export const dynamic = 'force-static'

const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const at = (day: string) => `${day}T00:00:00Z`
const entry = (path: string) => {
  const p = page(path)!, url = `${site.url}${path}`
  return `  <entry>
    <title>${safe(p.heading)}</title>
    <link href="${url}"/>
    <id>${url}</id>
    <published>${at(p.published ?? PUBLISHED)}</published>
    <updated>${at(p.updated)}</updated>
    <summary>${safe(p.description)}</summary>
  </entry>`
}
const text = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
  <title>${safe(page('/writing')!.heading)}</title>
  <subtitle>${safe(page('/writing')!.lead)}</subtitle>
  <link href="${site.url}/writing"/>
  <link rel="self" type="application/atom+xml" href="${site.url}/feed.xml"/>
  <id>${site.url}/writing</id>
  <updated>${at(articles.map((a) => a.date!).toSorted().at(-1)!)}</updated>
  <author><name>${safe(site.name)}</name><uri>${site.url}</uri></author>
${articles.map((a) => entry(a.to!)).join('\n')}
</feed>
`
export const GET = () => new Response(text, { headers: { 'content-type': 'application/atom+xml; charset=utf-8' } })
