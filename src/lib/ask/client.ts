import { isFact, type FactId } from '@/content/facts'
import { reply, type Reply } from './match'

export type Answer = Reply & { by: 'ai' | 'words' }

/**
 * Picks the facts that answer a question. With AI switched on, a model chooses them. Without it,
 * or if it is slow or busy, the matching in the browser does. Either way the words are mine.
 */
export async function ask(text: string, ai: boolean): Promise<Answer> {
  const plain: Answer = { ...reply(text), by: 'words' }
  if (!ai || plain.job || plain.personal) return plain
  try {
    const res = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: text }), signal: AbortSignal.timeout(5000) })
    if (!res.ok) return plain
    const { ids } = (await res.json()) as { ids?: unknown }
    if (!Array.isArray(ids)) return plain
    const real = ids.filter((id): id is FactId => typeof id === 'string' && isFact(id)).slice(0, 3)
    return { ...plain, ids: real, by: 'ai' }
  } catch {
    return plain
  }
}
