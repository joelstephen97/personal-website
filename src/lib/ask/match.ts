import { facts, questions, type FactId } from '@/content/facts'
import { basics, elsewhere, related, tools, type Tool } from '@/content/skills'
import { readJob, type Match } from './job'

/**
 * Answers a question without any AI, in the browser, instantly.
 * It can only pick facts that are already written, so it can never claim something that isn't true.
 */
/** `match` is there for a job post. `personal` is something to settle in an email, not on a web page. */
export type Reply = { ids: FactId[]; missing: string[]; have: Tool[]; job: boolean; match?: Match; personal?: boolean }
const PERSONAL = /\b(?:salar(?:y|ies)|compensation|day rate|hourly rate|expected pay|notice period|start date|availab(?:le|ility)|visas?|sponsorship|relocat(?:e|ion|ing))\b/i

const same: [RegExp, string][] = [
  [/real[\s-]?time/g, 'realtime'], [/front[\s-]?end/g, 'frontend'], [/back[\s-]?end/g, 'backend'], [/full[\s-]?stack/g, 'fullstack'],
  [/open[\s-]?source/g, 'opensource'], [/next\.?\s?js/g, 'nextjs'], [/node\.?\s?js/g, 'nodejs'], [/vue\.?\s?js/g, 'vue'], [/react\.?js/g, 'react'],
  [/ci\s?\/?\s?cd/g, 'cicd'], [/web\s?sockets?/g, 'websockets'], [/fine[\s-]?tun(?:e|ed|ing)/g, 'finetuning'], [/machine learning/g, 'ml'],
  [/large language models?|llms/g, 'llm'], [/artificial intelligence/g, 'ai'], [/e[\s-]commerce/g, 'ecommerce'], [/end[\s-]to[\s-]end/g, 'e2e'],
  [/multi[\s-]?player/g, 'multiplayer'], [/text[\s-]to[\s-]speech/g, 'tts'],
]
const skip = new Set('a an and any anything are as at be been can could did do does doing done for from get give had has have he her him his how i in into is it its joel just know let like made make many me more most much my of on or our please show some something stephen such tell that the their them they thing things this to too up us use used uses using want was we what when which who why will with work worked working works would write writes writing written you your'.split(' '))

const tidy = (s: string) => same.reduce((t, [from, to]) => t.replace(from, to), s.toLowerCase())
const words = (s: string) => tidy(s).match(/[a-z0-9+#]+/g) ?? []
/** "leading", "leads" and "leader" should all find "lead". */
const stem = (w: string) => (w.length > 5 ? w.replace(/(?:ations?|ings?|ers?|ed|es|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w)

type Entry = { id: FactId; strong: Set<string>; weak: Set<string> }
const index: Entry[] = (Object.keys(facts) as FactId[]).map((id) => ({
  id,
  strong: new Set(words(facts[id].words).map(stem)),
  weak: new Set(words(`${facts[id].title} ${facts[id].text}`).filter((w) => !skip.has(w)).map(stem)),
}))
/** A word only a few facts share says more than one they all do. */
const rarity = new Map<string, number>()
for (const e of index) for (const w of new Set([...e.strong, ...e.weak])) rarity.set(w, (rarity.get(w) ?? 0) + 1)

export function rank(text: string, most = 3): FactId[] {
  const asked = new Map<string, number>()
  for (const w of words(text)) if (!skip.has(w)) asked.set(stem(w), (asked.get(stem(w)) ?? 0) + 1)
  return index
    .map((e, i) => {
      let score = 0
      for (const [w, n] of asked) {
        const worth = (1 / Math.sqrt(rarity.get(w) ?? 1)) * Math.min(2, Math.sqrt(n))
        if (e.strong.has(w)) score += worth
        else if (e.weak.has(w)) score += worth * 0.6
      }
      return { id: e.id, score, i }
    })
    .filter((r) => r.score > 0.15)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .filter((r, _, all) => r.score >= all[0]!.score * 0.4)
    .slice(0, most)
    .map((r) => r.id)
}

const POST = /\b(?:requirements?:|responsibilities|qualifications|must[- ]haves?|nice[- ]to[- ]haves?|(?:we are|we're|we’re) (?:looking for|hiring)|\d\+? years)/i
/** A pasted job post is long, runs over several lines, or is worded like one. A question is none of these. */
export const isJob = (text: string) => text.length > 180 || (text.length > 90 && /\n/.test(text.trim())) || (text.length > 60 && !text.includes('?') && POST.test(text))

export function reply(text: string): Reply {
  if (isJob(text)) {
    const match = readJob(text)
    return { ids: rank(text), missing: match.gone.map((g) => g.name), have: match.used.flatMap((u) => u.tool ?? []), job: true, match }
  }
  const job = false
  const have = (Object.keys(tools) as Tool[]).filter((t) => tools[t].find.test(text))
  const missing = [...Object.keys(related).filter((t) => related[t]!.find.test(text)), ...Object.keys(elsewhere).filter((t) => elsewhere[t]!.test(text))]
  const known = questions.find((q) => tidy(q.q) === tidy(text.trim()))
  if (known) return { ids: known.ids, missing: [], have, job }
  if (PERSONAL.test(text)) return { ids: [], missing: [], have: [], job, personal: true }
  // Asked only about something that isn't here, the honest answer is no.
  const named = Object.values(basics).flatMap((b) => (b.fact && b.find.test(text) ? b.fact : []))
  if (missing.length && !have.length && !named.length) return { ids: [], missing, have, job }
  return { ids: [...new Set([...named, ...rank(text)])].slice(0, 3), missing, have, job }
}
