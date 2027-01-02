import { describe, expect, it } from 'vitest'
import { first, places } from '@/content/finder'
import { lines, play } from '@/content/menu'
import { page } from '@/content/pages'
import { site } from '@/content/site'
import { inside } from '@/content/tree'
import { fit, search } from '@/lib/find'
import { quote } from '@/lib/quote'

const top = (typed: string) => search(places, typed)[0]?.places[0]

describe('quick search', () => {
  it.each([['process', '/work/process-discovery'], ['scam', '/scamshield'], ['resume', site.cv], ['cv', site.cv], ['hire', `mailto:${site.email}`], ['flower', '/work/flower-trade-app'], ['animation', '/work/canvases/react-flow'], ['react flow', '/work/canvases/react-flow'], ['projects', '/work'], ['blog', '/writing'], ['career', '/experience'], ['experience', '/experience']])('takes "%s" to %s', (typed, to) => expect(top(typed)?.to).toBe(to))
  it('finds skills, and says where they were used', () => {
    const react = search(places, 'react').flatMap((g) => g.places).find((p) => p.kind === 'Skills' && p.name === 'React')
    expect(react?.by).toMatch(/Process Discovery/)
  })
  it('needs every word to fit', () => {
    expect(fit(places[0]!, 'home zebra')).toBe(0)
    expect(search(places, 'zzzz')).toEqual([])
    expect(search(places, '  ')).toEqual([])
  })
  it('leads only to pages that exist', () => {
    for (const p of [...places, ...first].filter((x) => x.to.startsWith('/') && x.to !== site.cv)) expect(p.to.split('#')[0] === '/' || page(p.to.split('#')[0]!), p.to).toBeTruthy()
  })
})
it('says something about every project in the Work menu', () => expect(Object.keys(lines).toSorted()).toEqual([...inside('/work')].toSorted()))

it('shows everything there is to play with in the Work menu', () => expect(play.map((p) => p.to).toSorted()).toEqual(inside('/work').flatMap(inside).toSorted()))

describe('a copy', () => {
  it('leaves names and addresses alone', () => expect(quote(site.email, '/')).toBeNull())
  it('says where longer words are from', () => {
    const words = 'I build canvases where people and AI work on the same thing at the same time.'
    expect(quote(words, '/')).toBe(`${words}\n\nFrom Joel Stephen, ${site.url}`)
    expect(quote(words, '/work')).toMatch(/\/work$/)
  })
})
