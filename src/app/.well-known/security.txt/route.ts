import { site } from '@/content/site'

/** Where to report a security problem, in the format of RFC 9116. Every release moves the end date on by 360 days. */
export const dynamic = 'force-static'

const expires = new Date(Date.now() + 360 * 86_400_000).toISOString().replace(/\.\d+Z$/, 'Z')

const text = `Contact: mailto:${site.email}
Expires: ${expires}
Preferred-Languages: en
Canonical: ${site.url}/.well-known/security.txt
`
export const GET = () => new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
