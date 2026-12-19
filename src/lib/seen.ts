import { useCallback, useEffect, useRef } from 'react'

/** Marks an element with `data-in` the first time it is properly on screen. CSS does the rest. */
export function useSeen<T extends Element>(amount = 0.4) {
  return useCallback((el: T | null) => {
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return
      el.setAttribute('data-in', '')
      io.disconnect()
    }, { threshold: amount })
    io.observe(el)
    return () => io.disconnect()
  }, [amount])
}

/** Marks an element with `data-live` while it is on screen, so anything that loops can pause when it isn't. */
export function liveRef(el: Element | null) {
  if (!el) return
  const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-live', !!e?.isIntersecting))
  io.observe(el)
  return () => io.disconnect()
}

/** Runs something once, the first time an element is on screen. */
export function useOnSeen<T extends Element>(run: () => void, amount = 0.3) {
  const ref = useRef<T>(null)
  const latest = useRef(run)
  useEffect(() => {
    latest.current = run
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return
      io.disconnect()
      latest.current()
    }, { threshold: amount })
    io.observe(el)
    return () => io.disconnect()
  }, [amount])
  return ref
}
