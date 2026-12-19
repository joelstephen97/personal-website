import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { addresses, page, pages } from '@/content/pages'
import { site } from '@/content/site'
import { hues } from '@/lib/og'
import { pieces } from '@/lib/rich'
import { description, homeJsonLd, jsonLdFor, metadataFor, title } from '@/lib/seo'

const words = pages.flatMap((p) => [p.lead, p.root.text, ...p.cards.map((c) => c.text), ...p.blocks.flatMap((b) => [...b.text, ...(b.after ?? [])]), ...(p.questions ?? []).flatMap((q) => [q.q, q.a])])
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
  it('can be reached from the text of another page', () => {
    for (const p of pages) expect(pages.some((q) => q !== p && q.next.includes(p.path)), p.path).toBe(true)
  })
  it('links only to pages that exist', () => {
    const links = [...pages.flatMap((p) => p.next), ...words.flatMap((t) => pieces(t).flatMap((x) => x.href ?? []))]
    for (const to of links.filter((l) => l.startsWith('/'))) {
      const path = to.split('#')[0]!
      expect(path === '/' || page(path), to).toBeTruthy()
    }
  })
})

describe('the home page', () => {
  it('fits a search result and says who, what and where', () => {
    expect(title.length).toBeLessThanOrEqual(60)
    expect(description.length).toBeLessThanOrEqual(160)
    for (const t of [title, description]) for (const w of ['joel stephen', 'senior frontend engineer', 'abu dhabi']) expect(t.toLowerCase()).toContain(w)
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
