import type { Counted } from './live/tally'

const live = process.env.NEXT_PUBLIC_LIVE_URL

/** Counts something that happened. Never a name, a question or a pasted job. */
export function count(what: Counted) {
  if (navigator.webdriver) return
  // It goes out even when the click leaves the page. If it gets lost, nothing else is.
  if (live) navigator.sendBeacon?.(live.replace(/^ws/, 'http').replace(/\/live$/, '/count'), what)
  ;(window as { gtag?: (...a: unknown[]) => void }).gtag?.('event', what.replaceAll(' ', '_').toLowerCase())
}
