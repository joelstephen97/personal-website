import { site } from '@/content/site'

/** Shorter than this is a name, an address or a number. Those are copied as they are. */
export const SHORT = 60

/** What lands in the clipboard: the words, and where they are from. Null leaves the copy alone. */
export function quote(text: string, path: string) {
  if (text.trim().length < SHORT) return null
  return `${text.trim()}\n\nFrom ${site.name}, ${site.url}${path === '/' ? '' : path}`
}

/** Adds the address of the page to a longer copy. Code and anything being typed stay exactly as they are. */
export function credit(e: ClipboardEvent) {
  const picked = getSelection()
  if (!picked || picked.isCollapsed || !e.clipboardData) return
  const node = picked.anchorNode, el = node instanceof Element ? node : node?.parentElement
  if (el?.closest('pre, code, input, textarea')) return
  const text = quote(picked.toString(), location.pathname)
  if (!text) return
  e.preventDefault()
  e.clipboardData.setData('text/plain', text)
}
