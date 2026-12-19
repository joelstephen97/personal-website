import { useCallback, type CSSProperties } from 'react'
import { still } from '@/lib/canvas/loop'

const last = new Map<string, { box: DOMRect; hue: string; t: number }>()

/** A highlight that slides from the option that had it to the one that has it now. The browser does the animating. */
export function Glide({ id, className, style }: { id: string; className?: string; style?: CSSProperties }) {
  const ref = useCallback((el: HTMLSpanElement | null) => {
    if (!el) return
    const now = el.getBoundingClientRect(), was = last.get(id), hue = getComputedStyle(el).backgroundColor
    // Both halves of the swap happen in one go, so an older position belongs to something else.
    if (was && performance.now() - was.t < 100 && !still()) {
      el.animate([
        { translate: `${was.box.x - now.x}px ${was.box.y - now.y}px`, width: `${was.box.width}px`, height: `${was.box.height}px`, backgroundColor: was.hue },
        { translate: '0 0', width: `${now.width}px`, height: `${now.height}px`, backgroundColor: hue },
      ], { duration: 520, easing: getComputedStyle(document.documentElement).getPropertyValue('--spring').trim() || 'ease-out' })
    }
    return () => void last.set(id, { box: el.getBoundingClientRect(), hue, t: performance.now() })
  }, [id])
  return <span ref={ref} aria-hidden className={className} style={style} />
}
