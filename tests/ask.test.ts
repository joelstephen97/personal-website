import { beforeEach, describe, expect, it, vi } from 'vitest'

const answer = (response: unknown, ok = true) => vi.fn(async () => new Response(JSON.stringify({ result: { response } }), { status: ok ? 200 : 429 }))
const post = (q: unknown, headers: Record<string, string> = { 'sec-fetch-site': 'same-origin' }) => new Request('http://x/api/ask', { method: 'POST', headers, body: JSON.stringify({ q }) })
const load = async () => (await import('@/app/api/ask/route')).POST

beforeEach(() => {
  vi.resetModules()
  vi.unstubAllGlobals()
  vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'account')
  vi.stubEnv('CLOUDFLARE_AI_TOKEN', 'token')
})

describe('asking the model', () => {
  it('returns the facts it picked, in order', async () => {
    vi.stubGlobal('fetch', answer('Sure! {"ids": ["voice", "pipes"]}'))
    expect(await (await (await load())(post('voice?'))).json()).toEqual({ ids: ['voice', 'pipes'] })
  })
  it('reads an answer that is already an object', async () => {
    vi.stubGlobal('fetch', answer({ ids: ['api'] }))
    expect(await (await (await load())(post('python?'))).json()).toEqual({ ids: ['api'] })
  })
  it('drops anything that is not a real fact', async () => {
    vi.stubGlobal('fetch', answer('{"ids": ["api", "made-up", "api", "toString"]}'))
    expect(await (await (await load())(post('a'))).json()).toEqual({ ids: ['api'] })
  })
  it('accepts "nothing answers that"', async () => {
    vi.stubGlobal('fetch', answer('{"ids": []}'))
    expect(await (await (await load())(post('favourite pizza?'))).json()).toEqual({ ids: [] })
  })
  it.each([['nonsense', answer('I cannot help')], ['only made-up facts', answer('{"ids": ["nope"]}')], ['an empty allowance', answer('', false)], ['a network error', vi.fn(async () => { throw new Error('down') })]])('gives way to matching in the browser on %s', async (_, fetch) => {
    vi.stubGlobal('fetch', fetch)
    expect((await (await load())(post('a'))).status).toBe(503)
  })
  it('asks once for the same question', async () => {
    const fetch = answer('{"ids": ["api"]}')
    vi.stubGlobal('fetch', fetch)
    const POST = await load()
    await POST(post('Python?'))
    await POST(post('  python? '))
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})

describe('who may ask', () => {
  it.each([{}, { 'sec-fetch-site': 'cross-site' }, { 'sec-fetch-site': 'none' }] as Record<string, string>[])('turns away anything but this page: %j', async (headers) => {
    const fetch = answer('{"ids": ["api"]}')
    vi.stubGlobal('fetch', fetch)
    expect((await (await load())(post('a', headers))).status).toBe(403)
    expect(fetch).not.toHaveBeenCalled()
  })
  it('stops a loop', async () => {
    vi.stubGlobal('fetch', answer('{"ids": ["api"]}'))
    const POST = await load()
    const codes = []
    for (let i = 0; i < 14; i++) codes.push((await POST(post(`q${i}`, { 'sec-fetch-site': 'same-origin', 'x-real-ip': '1.1.1.1' }))).status)
    expect(codes.filter((c) => c === 429)).toHaveLength(2)
    expect((await POST(post('b', { 'sec-fetch-site': 'same-origin', 'x-real-ip': '2.2.2.2' }))).status).toBe(200)
  })
  it.each([['', 400], [42, 400], ['x'.repeat(301), 400]])('refuses %s', async (q, status) => {
    expect((await (await load())(post(q))).status).toBe(status)
  })
  it('is off without a key', async () => {
    vi.stubEnv('CLOUDFLARE_AI_TOKEN', '')
    expect((await (await load())(post('a'))).status).toBe(503)
  })
})
