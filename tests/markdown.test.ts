import { describe, expect, it } from 'vitest'
import { GET } from '@/app/md/[[...slug]]/route'
import { pages } from '@/content/pages'
import { site } from '@/content/site'

const ask = (path: string) => GET(new Request(site.url + path), { params: Promise.resolve({ slug: path === '/' ? undefined : path.slice(1).split('/') }) } as never)

describe('Markdown for AI assistants', () => {
  it.each(['/', ...pages.map((p) => p.path)])('%s has its words and points to the real page', async (path) => {
    const res = await ask(path), text = await res.text()
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/markdown')
    expect(res.headers.get('vary')).toBe('Accept')
    expect(res.headers.get('link')).toContain(`<${site.url}${path === '/' ? '' : path}>`)
    expect(text).toMatch(/^# /)
    expect(text.length).toBeGreaterThan(300)
    expect(text).not.toMatch(/\]\(\/|undefined/)
  })
  it('answers an unknown address with a 404 that lists the pages', async () => {
    const res = await ask('/nope')
    expect(res.status).toBe(404)
    expect(await res.text()).toContain(`${site.url}/experience`)
  })
})
