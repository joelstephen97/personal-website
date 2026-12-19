// Reads the pages as they were built, and stops when Home grows too long or a link leads nowhere.
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

const HOME_WORDS = 600
const root = '.next/server/app'
const files = readdirSync(root, { recursive: true }).map(String).filter((f) => f.endsWith('.html') && !f.startsWith('_'))
const pages = new Map(files.map((f) => ['/' + relative('.', f).replaceAll('\\', '/').replace(/(?:^|\/)index\.html$|\.html$/, ''), readFileSync(join(root, f), 'utf8')]))
const routes = JSON.parse(readFileSync('.next/routes-manifest.json', 'utf8'))
const bad = []

const main = pages.get('/').match(/<main[\s\S]*<\/main>/)[0]
const words = main.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[#\w]+;/g, ' ').split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length
if (words > HOME_WORDS) bad.push(`Home has ${words} words. The limit is ${HOME_WORDS}.`)

const ids = new Map([...pages].map(([p, html]) => [p, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]))
let links = 0
for (const [p, html] of pages) {
  for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    if (!/^[/#]/.test(href)) continue
    links++
    const [to, id] = href.split('#'), path = to || p
    if (!pages.has(path)) {
      if (!existsSync(join('public', path)) && !routes.redirects.some((r) => r.source === path) && !routes.staticRoutes.some((r) => r.page === path)) bad.push(`${p} links to ${href}, which does not exist.`)
    } else if (id && !ids.get(path).has(id)) bad.push(`${p} links to ${href}, but there is no such place on that page.`)
  }
}
console.log(`${pages.size} pages, ${links} links inside the site, ${words} words on Home.`)
if (bad.length) {
  console.error([...new Set(bad)].join('\n'))
  process.exit(1)
}
