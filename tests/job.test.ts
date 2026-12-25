import { describe, expect, it } from 'vitest'
import { idOf, pages } from '@/content/pages'
import { basics, elsewhere, related, tools } from '@/content/skills'
import { fromLink, linkOf, readJob } from '@/lib/ask/job'
import { reply } from '@/lib/ask/match'

const all = (text: string) => {
  const m = readJob(text)
  return { used: m.used.map((u) => u.name), near: m.near.map((n) => n.name), gone: m.gone.map((g) => g.name) }
}

const front = `Senior Frontend Engineer
About the role
You will react quickly to customers and go above and beyond.
Requirements
- 5+ years with React, TypeScript and Next.js
- Strong HTML, CSS and JavaScript
- State management with Redux
- Testing with Jest or Cypress
Nice to have
- Experience with Angular
- Figma`

const platform = `Platform Engineer
Must have
* Jenkins, Terraform and Rust.
* GCP or AWS
* Swift incident response
No PHP experience needed.`

const nurse = `Registered Nurse
Requirements
- A valid nursing licence and two years on a hospital ward
- Calm under pressure, and able to react to emergencies
- Excellent notes and a swift, kind manner with patients
- Willing to go to other sites and work nights`

describe('reading a job post', () => {
  it('sorts a frontend job into used, related and not here', () => {
    const r = all(front)
    expect(r.used).toEqual(expect.arrayContaining(['React', 'TypeScript', 'Next.js', 'HTML and CSS', 'JavaScript', 'Cypress', 'Figma']))
    expect(r.near.sort()).toEqual(['Angular', 'Jest', 'Redux'])
    expect(r.gone).toEqual([])
  })
  it('knows what the post calls optional', () => {
    const m = readJob(front)
    expect(m.used.find((u) => u.name === 'Figma')!.nice).toBe(true)
    expect(m.used.find((u) => u.name === 'React')!.nice).toBe(false)
    expect(m.near.find((n) => n.name === 'Angular')!.nice).toBe(true)
  })
  it('says so when the job is mostly something else', () => {
    const r = all(platform)
    expect(r.used).toEqual(['AWS'])
    expect(r.near.sort()).toEqual(['GCP', 'Jenkins'])
    expect(r.gone.sort()).toEqual(['Rust', 'Terraform'])
  })
  it('finds nothing in a job from another field', () => {
    expect(all(nurse)).toEqual({ used: [], near: [], gone: [] })
    expect(readJob(nurse).plain).toBeGreaterThan(2)
  })
  it.each([
    ['AWS, Kubernetes and Go.', true], ['Go, GraphQL', true], ['services in Go', true], ['Go developer', true], ['Golang', true], ['Python/Go', true],
    ['Go above and beyond', false], ['our go-to-market team', false], ['Go-to-market in Go-to-market teams', false], ['Go and find out', false], ['ready to go.', false], ['Go to our site', false],
  ])('reads Go in "%s" as %s', (text, is) => expect(all(text).used.includes('Go')).toBe(is))
  it('knows the tools from my own projects and from the portal', () => expect(all('Kubernetes, Kotlin and Go, with Playwright and NestJS').used.toSorted()).toEqual(['Go', 'Kotlin', 'Kubernetes', 'NestJS', 'Playwright']))
  it('does not read JavaScript into Next.js', () => expect(all('Next.js and Node.js').used).toEqual(['Next.js', 'Node.js']))
  it.each([['No Java needed.', 'Java'], ['Python rather than Ruby', 'Ruby']])('leaves out what "%s" turns down', (text, name) => expect(all(text).gone).not.toContain(name))
})

describe('telling a job from a question', () => {
  it('reads a short job on one line', () => {
    const r = reply('Senior Frontend Engineer. Requirements: 5 years with React and Next.js. Experience with Jenkins. Backend services in Rust.')
    expect(r.job).toBe(true)
    expect(r.have).toEqual(expect.arrayContaining(['React', 'Next.js']))
    expect(r.missing).toEqual(['Rust'])
    expect(r.match!.near.map((n) => n.name)).toEqual(['Jenkins'])
  })
  it.each(['Do you have 5 years of experience with React, TypeScript and Next.js in production?', 'Tell me how you made the workflow canvas fast for people with very large graphs', 'Have you used Go?'])('leaves "%s" a question', (q) => expect(reply(q).job).toBe(false))
})

describe('the link to a match', () => {
  it('holds the matched tools and nothing from the post', () => {
    const m = readJob(`Acme Secret Project, 900k\n${front}\n${platform}`), link = linkOf(m)
    expect(link).toMatch(/^\/experience#job=[a-z0-9,-]+$/)
    for (const word of ['acme', 'secret', '900', 'jenkins', 'terraform', 'angular']) expect(link).not.toContain(word)
    expect(fromLink(link.slice(link.indexOf('#')))!.used.map((u) => u.name).sort()).toEqual(m.used.map((u) => u.name).sort())
  })
  it.each(['', '#skills', '#job=', '#job=cobol,jenkins', '#job=<script>'])('ignores %j', (hash) => expect(fromLink(hash)).toBeNull())
})

describe('the lists behind it', () => {
  it('link to places that exist', () => {
    for (const { to } of [...Object.values(tools), ...Object.values(basics)] as { to?: string }[]) {
      if (!to) continue
      const [path, id] = to.split('#'), page = pages.find((p) => p.path === path)
      expect(page, to).toBeTruthy()
      if (id) expect(page!.blocks.flatMap((b) => [idOf(b), ...(b.parts ?? []).map((x) => x.id)]), to).toContain(id)
    }
  })
  it('never hold the same name twice', () => {
    const names = [tools, basics, related, elsewhere].flatMap((o) => Object.keys(o))
    expect(new Set(names).size).toBe(names.length)
  })
})

describe('questions that belong in an email', () => {
  it.each(['What salary do you want?', 'What is your notice period?', 'Are you available in March?', 'Do you need a visa?'])('does not answer "%s"', (q) => {
    const r = reply(q)
    expect(r.ids).toEqual([])
    expect(r.personal).toBe(true)
  })
  it('still answers ordinary questions', () => expect(reply('Have you used Kafka in production?').ids.length).toBeGreaterThan(0))
})
