/** A ring of light through the dots behind the page, starting wherever something lands. */
export type Ripple = { x: number; y: number; hue: string }
type Listener = (r: Ripple) => void

const listeners = new Set<Listener>()

export function onRipple(f: Listener) {
  listeners.add(f)
  return () => void listeners.delete(f)
}

/** Sends a ripple out from the middle of an element, in that element's colour. */
export function ripple(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  rippleAt({ x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY, hue: getComputedStyle(el).getPropertyValue('--hue').trim() })
}

export function rippleAt(r: Ripple) {
  for (const f of listeners) f(r)
}
