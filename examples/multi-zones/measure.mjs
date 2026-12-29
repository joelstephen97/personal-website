// From a click to the new heading on screen, and what had to be downloaded for it.
// Start both zones first. Every request passes through a proxy that adds 150 ms and shares 1.6 Mbit/s, so no kind of navigation gets a faster line.
import http from 'node:http'
import puppeteer from 'puppeteer-core'

const RUNS = Number(process.argv[2] ?? 15), DELAY = 150, RATE = 200 // bytes per millisecond
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const middle = (all) => all.toSorted((a, b) => a - b)[all.length >> 1]

/** Reports the moment a heading is on screen. The proxy puts it into every page, so it is also there in one that loads in the background. */
const note = () => {
  let last
  const look = () => {
    const h1 = document.querySelector('h1')?.textContent
    if (!h1 || h1 === last || document.prerendering) return
    last = h1
    requestAnimationFrame(() => requestAnimationFrame(() => navigator.sendBeacon('/__seen', JSON.stringify({ h1, at: performance.timeOrigin + performance.now(), ahead: performance.getEntriesByType('navigation')[0].activationStart > 0 }))))
  }
  new MutationObserver(look).observe(document, { subtree: true, childList: true, characterData: true })
  document.addEventListener('prerenderingchange', look)
}

let free = 0, sent = [], seen = {}
const slow = http.createServer(async (ask, answer) => {
  if (ask.url === '/__seen') {
    let told = ''
    for await (const part of ask) told += part
    seen = JSON.parse(told)
    return answer.writeHead(204).end()
  }
  const up = http.request({ port: 3200, path: ask.url, method: ask.method, headers: /document|empty/.test(ask.headers['sec-fetch-dest']) && !ask.headers.rsc ? { ...ask.headers, 'accept-encoding': 'identity' } : ask.headers }, async (from) => {
    const parts = []
    for await (const part of from) parts.push(part)
    const now = Date.now()
    let body = Buffer.concat(parts)
    free = Math.max(free, now + DELAY) + body.length / RATE
    sent.push({ url: ask.url, size: body.length })
    if (/html/.test(from.headers['content-type'])) {
      body = Buffer.from(body.toString().replace('<head>', `<head><script>(${note})()</script>`))
      delete from.headers['content-length']
    }
    await wait(free - now)
    answer.writeHead(from.statusCode, from.headers).end(body)
  })
  ask.pipe(up)
})
await new Promise((r) => slow.listen(3299, '127.0.0.1', r))

const browser = await puppeteer.launch({ channel: 'chrome', headless: true })

async function go({ to, title, warm, hover }) {
  const context = await browser.createBrowserContext(), page = await context.newPage()
  if (warm) await page.goto(`http://localhost:3299${to}`, { waitUntil: 'networkidle0' })
  await page.goto('http://localhost:3299/', { waitUntil: 'networkidle0' })
  if (!hover) await page.evaluate(() => document.querySelector('script[type=speculationrules]')?.remove())
  const link = await page.$(`a[href="${to}"]`)
  sent = []
  seen = {}
  if (hover) { await link.hover(); await wait(hover) }
  const start = performance.timeOrigin + performance.now()
  // Never waited for: the page it was clicked on may be gone before the answer.
  link.click().catch(() => {})
  for (let i = 0; seen.h1 !== title; i++) {
    if (i > 400) throw new Error(`"${title}" never showed`)
    await wait(20)
  }
  await wait(1500)
  const kb = sent.reduce((n, s) => n + s.size, 0) / 1000, files = sent.length
  await context.close()
  return { ms: seen.at - start, kb, files, ahead: seen.ahead }
}

const cases = {
  'Same zone': { to: '/products', title: 'Products' },
  'Other zone, first visit': { to: '/docs', title: 'Docs' },
  'Other zone, files cached': { to: '/docs', title: 'Docs', warm: true },
  'Other zone, loaded on hover (300 ms)': { to: '/docs', title: 'Docs', hover: 300 },
  'Other zone, loaded on hover (1 s)': { to: '/docs', title: 'Docs', hover: 1000 },
}
for (const [name, how] of Object.entries(cases)) {
  const all = []
  for (let i = 0; i < RUNS; i++) all.push(await go(how))
  const ms = all.map((r) => r.ms)
  console.log(`${name.padEnd(38)} ${middle(ms).toFixed(0).padStart(5)} ms  (${Math.min(...ms).toFixed(0)} to ${Math.max(...ms).toFixed(0)})  ${middle(all.map((r) => r.kb)).toFixed(0).padStart(4)} kB in ${middle(all.map((r) => r.files))} requests${how.hover ? `, ready beforehand ${all.filter((r) => r.ahead).length} of ${RUNS}` : ''}`)
}
await browser.close()
slow.close()
