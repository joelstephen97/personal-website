import { describe, expect, it } from 'vitest'
import { facts, isFact, questions } from '@/content/facts'
import { parts, tools, uses, type Tool } from '@/content/skills'
import { rank, reply } from '@/lib/ask/match'

describe('questions people type', () => {
  const cases: [string, string[]][] = [
    ['Have you worked with Kafka?', ['wired']],
    ['do you know react', ['front']],
    ['what awards have you won', ['award']],
    ['Where are you based?', ['place']],
    ['how many years of experience do you have', ['since']],
    ['have you mentored anyone?', ['mentor']],
    ['where did you study', ['degree']],
    ['any payments experience?', ['pay']],
    ['real-time collaboration', ['multi']],
    ['can you design?', ['design']],
    ['computer vision', ['vision']],
    ['what languages do you speak', ['speaks']],
    ['how do I contact you', ['mail']],
    ['tell me about your side projects', ['store', 'cursor']],
    ['have you built AI agents', ['agents']],
    ['RAG', ['rag']],
    ['do you write tests', ['tests']],
    ['docker', ['cloud']],
    ['Have you used Go?', ['workshop']],
    ['do you know Kubernetes', ['flags']],
    ['how many pull requests have you merged', ['record']],
  ]
  it.each(cases)('%s', (q, want) => {
    const got = reply(q).ids
    for (const id of want) expect(got, `got ${got.join(', ')}`).toContain(id)
  })

  it('answers the suggested questions with the facts chosen for them', () => {
    for (const q of questions) expect(reply(q.q).ids).toEqual(q.ids)
  })

  it('says no when something is not in the stack', () => {
    const r = reply('Do you know Jenkins?')
    expect(r.ids).toEqual([])
    expect(r.missing).toEqual(['Jenkins'])
    expect(reply('have you used Rust or Java').missing).toEqual(['Rust', 'Java'])
  })

  it('finds nothing in nonsense', () => {
    expect(rank('qwerty zxcvb')).toEqual([])
    expect(rank('')).toEqual([])
  })
})

describe('a pasted job', () => {
  const post = `Senior Frontend Engineer
We are looking for someone with 5+ years of React, TypeScript and Next.js.
You will work with our Python (FastAPI) team on real-time collaboration features.
Nice to have: Jenkins, Rust, GraphQL, AWS. You will mentor junior engineers.`
  const r = reply(post)
  it('is recognised as a job', () => expect(r.job).toBe(true))
  it('lists what matches', () => expect(r.have).toEqual(expect.arrayContaining(['React', 'TypeScript', 'Next.js', 'Python', 'FastAPI', 'GraphQL', 'AWS'])))
  it('lists what does not', () => expect([r.missing, r.match!.near.map((n) => n.name)]).toEqual([['Rust'], ['Jenkins']]))
  it('never mistakes JavaScript for Java, or a verb for a language', () => {
    expect(reply('You know JavaScript and are ready to go').missing).toEqual([])
  })
})

describe('the facts hold together', () => {
  it('only points at facts and tools that exist', () => {
    for (const id of questions.flatMap((q) => q.ids)) expect(isFact(id)).toBe(true)
    const placed = parts.flatMap((p) => p.tools)
    expect(new Set(placed).size).toBe(placed.length)
    expect([...placed].sort()).toEqual(Object.keys(tools).sort())
    for (const u of uses) for (const t of u.on) expect(placed).toContain(t)
  })
  it('stays short enough for a card', () => {
    for (const f of Object.values(facts)) expect(f.text.length).toBeLessThan(110)
  })
})

describe('tools in a job post', () => {
  const post = `Senior Full Stack Engineer
- Strong React, TypeScript and Next.js
- Python with FastAPI or Django
- PostgreSQL, Redis and Kafka
- Jenkins and Terraform
- LLM products, RAG and evaluation
Design, build and ship features with the team.`
  it('finds every tool that is named, however it is spelled', () => {
    expect(reply(post).have.toSorted()).toEqual(['Django', 'Evaluation', 'FastAPI', 'Kafka', 'Next.js', 'PostgreSQL', 'Python', 'RAG', 'React', 'Redis', 'TypeScript'])
  })
  it('says which are not here, and which are close', () => {
    expect(reply(post).missing).toContain('Terraform')
    expect(reply(post).match!.near.map((n) => n.name)).toContain('Jenkins')
  })
  it('counts only what is named, not what it implies', () => {
    expect(reply('We build LLM products on SQL and NoSQL databases.\nOur services are event-driven and real-time, with computer vision and text-to-speech.').have).toEqual([])
  })
  it('recognises each tool by its own name', () => {
    for (const t of Object.keys(tools) as Tool[]) expect(tools[t].find.test(t === 'Evaluation' ? 'LLM evaluation' : t === 'Agents' ? 'AI agents' : t), t).toBe(true)
  })
})
