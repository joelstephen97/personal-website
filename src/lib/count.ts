import { track } from '@vercel/analytics'

/** Counts something that happened. Never a name, a question or a pasted job. */
export function count(what: 'cv' | 'email' | 'store' | 'canvas' | 'visitor', detail?: Record<string, string>) {
  track(what, detail)
  ;(window as { gtag?: (...a: unknown[]) => void }).gtag?.('event', what, detail)
}
