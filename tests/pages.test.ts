import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { GET as feed } from '@/app/feed.xml/route'
import { addresses, articles, entriesOf, idOf, page, pages, type Page } from '@/content/pages'
import { stops } from '@/content/places'
import { areas, months, record } from '@/content/record'
import { site } from '@/content/site'
import { inside, isPath, nameOf, partOf, parts, paths, steps, type Path } from '@/content/tree'
import { place, projects } from '@/content/work'
import { hues } from '@/lib/og'
import { policy } from '@/lib/policy'
import { pieces } from '@/lib/rich'
import { description, homeJsonLd, jsonLdFor, metadataFor, title } from '@/lib/seo'

const words = pages.flatMap((p) => [p.lead, p.root.text, ...p.cards.map((c) => c.text), ...p.blocks.flatMap((b) => [...b.text, ...(b.after ?? []), ...(b.parts ?? []).flatMap((x) => x.points)]), ...(p.entries ?? []).map((e) => e.text), ...(p.questions ?? []).flatMap((q) => [q.q, q.a])])
const all = [title, description, ...words, ...pages.flatMap((p) => [p.title, p.description, p.heading])].join('\n')

describe('every page', () => {
  it.each(pages.map((p) => [p.path, p] as const))('%s describes itself, and only itself', (path, p) => {
    const m = metadataFor(p)
    expect(m.alternates?.canonical).toBe(path)
    expect(m.openGraph).toMatchObject({ url: path, siteName: site.name, title: p.title, description: p.description })
    expect(p.title).toContain(site.name)
    expect(p.title.length).toBeLessThanOrEqual(60)
    expect(p.description.length).toBeGreaterThanOrEqual(110)
    expect(p.description.length).toBeLessThanOrEqual(160)
    expect(p.updated).toMatch(/^\d{4}-\d\d-\d\d$/)
  })
  it('has a colour its share picture knows', () => {
    for (const p of pages) expect(hues[p.hue], p.path).toBeTruthy()
  })
  it('has its own title, description and heading', () => {
    for (const key of ['title', 'description', 'heading', 'path'] as const) expect(new Set(pages.map((p) => p[key])).size).toBe(pages.length)
  })
  it('leads only to parts that exist', () => {
    const ids = (p: Page) => p.blocks.flatMap((b) => [idOf(b), ...(b.parts ?? []).map((x) => x.id)])
    for (const p of pages) {
      expect(new Set(ids(p)).size, p.path).toBe(ids(p).length)
      for (const c of p.cards) if (c.to) expect(ids(p), `${p.path}#${c.to}`).toContain(c.to)
      for (const x of p.blocks.flatMap((b) => b.parts ?? [])) if (x.more) expect(pages.some((q) => q.path === x.more!.to), x.more.to).toBe(true)
    }
    const jobs = ids(page('/experience')!)
    for (const s of JSON.stringify(stops).match(/\/experience#[a-z0-9-]+/g) ?? []) expect(jobs, s).toContain(s.split('#')[1])
    for (const id of Object.values(place)) expect(jobs, id).toContain(id)
  })
  it('lists every article, and every article has a picture', () => {
    expect(articles.map((a) => a.to).toSorted()).toEqual(pages.filter((p) => p.path.startsWith('/writing/')).map((p) => p.path).toSorted())
    for (const a of articles) expect(a.scene, a.title).toBeTruthy()
  })
  it('links only to pages that exist', () => {
    const links = words.flatMap((t) => pieces(t).flatMap((x) => x.href ?? []))
    for (const to of links.filter((l) => l.startsWith('/'))) {
      const path = to.split('#')[0]!
      expect(path === '/' || page(path), to).toBeTruthy()
    }
  })
})

describe('the feed', () => {
  it('holds every article, with nothing that would break it', async () => {
    const xml = await feed().text()
    for (const a of articles) expect(xml).toContain(`<id>${site.url}${a.to}</id>`)
    expect(xml.match(/<entry>/g)).toHaveLength(articles.length)
    expect(xml.replace(/&#\d+;/g, '')).not.toMatch(/&/)
  })
})

describe('what a page may load', () => {
  const of = (p: string, name: string) => p.split('; ').find((d) => d.startsWith(name))
  it('connects to the live server, and to Google only when it is in use', () => {
    const p = policy({ live: 'wss://live.example/live', google: false })
    expect(of(p, 'connect-src')).toBe("connect-src 'self' wss://live.example https://live.example")
    expect(p).not.toContain('google')
    expect(of(policy({ google: true }), 'script-src')).toContain('googletagmanager.com')
  })
  it('takes no scripts from other sites', () => expect(of(policy({ google: false }), 'script-src')).toBe("script-src 'self' 'unsafe-inline'"))
})

describe('the way around', () => {
  const linked = (p: Path) => [...(p === '/' ? parts.flatMap(inside) : inside(p)), ...parts, ...steps(p).map((s) => s.to.split('#')[0]!)]
  it('gives every page a place in the tree, and every place a page', () => {
    expect(paths.filter((p) => p !== '/').toSorted()).toEqual(pages.map((p) => p.path).toSorted())
  })
  it('lights one part of the menu on every page', () => {
    for (const p of paths) expect(parts, p).toContain(partOf(p))
    expect(partOf('/scamshield')).toBe('/work')
    expect(partOf('/abu-dhabi')).toBe('/experience')
    expect(partOf('/nowhere')).toBeNull()
  })
  it('is never more than two clicks from home to anywhere', () => {
    const one = new Set(linked('/')), two = new Set([...one].flatMap((p) => linked(p as Path)))
    for (const p of paths) expect(one.has(p) || two.has(p), p).toBe(true)
  })
  it('ends pages with steps to other pages, and to parts of them that exist', () => {
    const jobs = page('/experience')!.blocks.flatMap((b) => (b.parts ?? []).map((x) => x.id))
    for (const p of paths.filter((x) => x !== '/')) {
      const all = steps(p)
      expect(all.length, p).toBeGreaterThan(0)
      for (const s of all) {
        const [to, id] = s.to.split('#')
        expect(isPath(to!) && to !== p, s.to).toBe(true)
        if (id) expect(jobs).toContain(id)
      }
    }
  })
  it('ends every project the same way: its job, the next project, all work', () => {
    for (const p of inside('/work')) expect(steps(p).map((s) => s.as), p).toEqual(['Back to', 'In my experience', 'Next project'])
    // Following "next" visits all of them.
    const seen = new Set<string>()
    for (let p: string = '/work/process-discovery'; !seen.has(p); p = steps(p as Path)[2]!.to) seen.add(p)
    expect(seen.size).toBe(inside('/work').length)
  })
  it('calls a project the same thing everywhere', () => {
    expect(entriesOf(page('/work')!).map((e) => [e.to, e.title])).toEqual(inside('/work').map((p) => [p, nameOf(p)]))
    expect(page('/work')!.cards.map((c) => c.title).toSorted()).toEqual(inside('/work').map(nameOf).toSorted())
    for (const p of projects) expect(inside('/work').map(nameOf)).toContain(p.title)
  })
  it('says that ScamShield is my own project wherever it is listed', () => {
    const said = [projects.find((p) => p.id === 'ss')!.by, page('/scamshield')!.root.by, page('/scamshield')!.lead, ...entriesOf(page('/work')!).filter((e) => e.to === '/scamshield').map((e) => e.by), page('/experience')!.blocks.flatMap((b) => b.parts ?? []).find((x) => x.id === 'scamshield')!.by]
    for (const t of said) expect(t).toMatch(/my own project/i)
  })
})

describe('the home page', () => {
  it('fits a search result and says who, what and where', () => {
    expect(title.length).toBeLessThanOrEqual(60)
    expect(description.length).toBeLessThanOrEqual(160)
    for (const t of [title, description]) for (const w of ['joel stephen', 'frontend engineer', 'abu dhabi']) expect(t.toLowerCase()).toContain(w)
  })
})

describe('what search engines read', () => {
  it('lists every page once, with the date its words changed', () => {
    const map = sitemap()
    expect(map.map((m) => m.url)).toEqual([site.url, ...pages.map((p) => site.url + p.path)])
    expect(map.map((m) => m.lastModified)).toEqual(addresses.map((a) => a.updated))
  })
  it('lets every crawler in, AI ones included', () => {
    expect(robots().rules).toEqual({ userAgent: '*', allow: '/', disallow: '/api/' })
    expect(robots().sitemap).toBe(`${site.url}/sitemap.xml`)
  })
  it('has structured data that refers only to things it defines, and no picture of me', () => {
    for (const data of [homeJsonLd, ...pages.map(jsonLdFor)]) {
      const graph = data['@graph'] as Record<string, unknown>[]
      const known = graph.map((g) => g['@id'])
      for (const [, id] of JSON.stringify(graph).matchAll(/\{"@id":"([^"]+)"\}/g)) expect(known).toContain(id)
      expect(graph.find((g) => g['@type'] === 'Person')).not.toHaveProperty('image')
    }
  })
  it('keeps the Search Console and IndexNow files', () => {
    for (const f of ['google251fc11ffa82487e.html', 'a61b9e4558a78766c41121d455850959.txt']) expect(existsSync(`public/${f}`)).toBe(true)
  })
})

describe('the words', () => {
  it('leave out what must stay private', () => {
    expect(all).not.toMatch(/\bsalary\b|notice period|open to work/i)
  })
  it('split into text and links', () => {
    expect(pieces('See [a page](/work) now')).toEqual([{ text: 'See ' }, { text: 'a page', href: '/work' }, { text: ' now' }])
    expect(pieces('Plain')).toEqual([{ text: 'Plain' }])
  })
})

describe('the record', () => {
  it('adds up, by month and by area', () => {
    const sum = (of: { n: number }[]) => of.reduce((t, x) => t + x.n, 0)
    expect([sum(months), sum(areas), record.atWork + record.own]).toEqual([record.merged, record.merged, record.merged])
  })
  it('leads to pages and parts that exist', () => {
    for (const { to } of areas) {
      if (!to) continue
      const [path, id] = to.split('#'), p = page(path!)
      expect(p, to).toBeTruthy()
      if (id) expect(p!.blocks.map(idOf), to).toContain(id)
    }
  })
  // Hashes, because this repo is public and the test would give the names away.
  it('never names my private tools', () => {
    const secret = new Set(['43a52bc7d59d', 'a3e051236792', '142d52c064ef', 'b7b2a8c9eef8', '41b589ea15f2', '636396f02b65'])
    const words = new Set((all + JSON.stringify(pages)).toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g))
    expect([...words].filter((w) => secret.has(createHash('sha256').update(w).digest('hex').slice(0, 12)))).toEqual([])
  })
})
