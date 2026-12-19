let here: Promise<void> | undefined
const signs = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'scroll'] as const

/** Settles at the first sign of a person. Decoration that is heavy to start waits for it, so it never slows the page down while it loads. */
export const stirred = () => (here ??= new Promise((done) => {
  const quit = new AbortController()
  for (const s of signs) addEventListener(s, () => {
    quit.abort()
    done()
  }, { passive: true, capture: true, signal: quit.signal })
}))
