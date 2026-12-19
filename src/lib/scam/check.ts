/**
 * A small copy of the address check in ScamShield, for the demo on this page.
 * It only reads the text of an address. Nothing is opened, looked up or sent.
 */
export type Level = 'safe' | 'suspicious' | 'dangerous'
export type Sign = { kind: 'Brand' | 'Link'; text: string }
export type Verdict = { host: string; level: Level; brand?: string; /** The address the copied brand really uses. */ home?: string; signs: Sign[] }

const brands: [name: string, ...domains: string[]][] = [
  ['PayPal', 'paypal.com', 'paypal.me'], ['Netflix', 'netflix.com'], ['Amazon', 'amazon.com', 'amazon.ae', 'amazon.co.uk', 'amazon.in', 'amazon.de'],
  ['Google', 'google.com', 'google.ae', 'google.co.uk', 'google.co.in'], ['Microsoft', 'microsoft.com', 'live.com', 'office.com'], ['Apple', 'apple.com', 'icloud.com'],
  ['Facebook', 'facebook.com', 'fb.com'], ['Instagram', 'instagram.com'], ['WhatsApp', 'whatsapp.com'], ['Coinbase', 'coinbase.com'], ['Binance', 'binance.com'],
  ['GitHub', 'github.com', 'github.io'], ['LinkedIn', 'linkedin.com'], ['Dropbox', 'dropbox.com'], ['Spotify', 'spotify.com'], ['Steam', 'steampowered.com', 'steamcommunity.com'],
]
const urgent = ['login', 'signin', 'secure', 'security', 'verify', 'verification', 'account', 'update', 'billing', 'support', 'confirm', 'unlock', 'wallet', 'payment', 'recover']
const abused = new Set(['top', 'xyz', 'click', 'icu', 'cfd', 'sbs', 'buzz', 'rest', 'zip', 'mov', 'cam', 'quest', 'lol', 'monster', 'tk', 'ml', 'ga', 'cf', 'gq'])
const looks: [RegExp, string][] = [[/rn/g, 'm'], [/vv/g, 'w'], [/0/g, 'o'], [/1/g, 'l'], [/3/g, 'e'], [/4/g, 'a'], [/5/g, 's'], [/7/g, 't'], [/8/g, 'b'], [/\$/g, 's'], [/а/g, 'a'], [/е/g, 'e'], [/о/g, 'o'], [/р/g, 'p'], [/с/g, 'c'], [/і/g, 'i']]
const alias = (s: string) => looks.reduce((t, [from, to]) => t.replace(from, to), s)

/** How many single-letter changes turn one word into the other. */
function apart(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]!
}

/** The host in whatever was typed, or null if there isn't one. */
export function hostOf(text: string): string | null {
  const host = text.trim().toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, '').replace(/^[^/@]*@/, '').split(/[/?#:\s]/)[0]!.replace(/\.$/, '')
  return /^(?=.{4,253}$)(?:[^\s.]{1,63}\.)+[^\s.]{2,63}$/.test(host) ? host : null
}

export function check(text: string): Verdict | null {
  const host = hostOf(text)
  if (!host) return null
  if (brands.some(([, ...own]) => own.some((d) => host === d || host.endsWith(`.${d}`)))) return { host, level: 'safe', signs: [] }

  const labels = host.split('.')
  const end = labels.at(-1)!
  const bits = labels.slice(0, -1).flatMap((l) => l.split('-')).filter(Boolean)
  const signs: Sign[] = []

  const copied = brands.find(([name]) => {
    const n = name.toLowerCase()
    return bits.some((b) => alias(b) === alias(n) || (n.length > 5 && alias(b).includes(alias(n))) || (n.length > 5 && Math.abs(b.length - n.length) < 2 && apart(alias(b), alias(n)) === 1))
  })
  const [brand, home] = copied ?? []
  if (brand) {
    signs.push({ kind: 'Brand', text: 'Domain looks like it impersonates a well-known brand.' })
    if (!bits.includes(brand.toLowerCase())) signs.push({ kind: 'Brand', text: `This domain closely resembles ${brand}'s real domain. Check the address bar carefully before entering anything.` })
  }
  const pushy = urgent.filter((w) => bits.some((b) => b === w || (w.length > 5 && b.includes(w))))
  if (pushy.length > (brand ? 0 : 1)) signs.push({ kind: 'Link', text: 'URL contains urgency or security keywords.' })
  if (abused.has(end)) signs.push({ kind: 'Link', text: 'Domain uses a top-level domain frequently abused by scams.' })
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) signs.push({ kind: 'Link', text: 'The address is a bare number instead of a name.' })
  if (labels.some((l) => l.startsWith('xn--')) || /[^\p{ASCII}]/u.test(host)) signs.push({ kind: 'Link', text: 'The address uses letters that can pass for others.' })
  if (host.split('-').length > 3) signs.push({ kind: 'Link', text: 'The address is strung together with hyphens.' })

  const level: Level = brand || signs.length > 2 ? 'dangerous' : signs.length ? 'suspicious' : 'safe'
  return { host, level, brand, home, signs }
}
