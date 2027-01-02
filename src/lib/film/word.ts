import type { Pt } from '@/lib/canvas/wire'

/** "hello" in one stroke, without lifting the pen. Up is positive here, as it is on paper. */
const pen: [x: number, y: number][] = [
  [-26, 6], [4, 36], [34, 104], [48, 160], [40, 186], [24, 172], [18, 120], [16, 60], [14, 2],
  [20, 46], [42, 88], [66, 96], [78, 74], [78, 36], [84, 6], [104, 4], [128, 30],
  [156, 58], [168, 86], [152, 102], [130, 84], [124, 46], [138, 10], [166, 2], [192, 28],
  [220, 92], [236, 154], [226, 186], [208, 170], [202, 108], [204, 42], [220, 4], [242, 16],
  [272, 82], [292, 150], [284, 186], [264, 172], [256, 110], [258, 44], [274, 4], [298, 14],
  [318, 46], [340, 86], [370, 102], [400, 84], [410, 48], [392, 10], [360, 2], [338, 22], [332, 54], [342, 84],
]

/** A smooth curve through every point. */
function curve(p: Pt[], parts = 24): Pt[] {
  const all: Pt[] = []
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)]!, b = p[i]!, c = p[i + 1]!, d = p[Math.min(p.length - 1, i + 2)]!
    for (let k = 0; k < parts; k++) {
      const t = k / parts, t2 = t * t, t3 = t2 * t
      const at = (m: 'x' | 'y') => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3)
      all.push({ x: at('x'), y: at('y') })
    }
  }
  all.push(p.at(-1)!)
  return all
}

const line = curve(pen.map(([x, y]) => ({ x: x - 192, y: 94 - y })))
const far = line.reduce<number[]>((sum, p, i) => [...sum, i ? sum[i - 1]! + Math.hypot(p.x - line[i - 1]!.x, p.y - line[i - 1]!.y) : 0], [])
export const LENGTH = far.at(-1)!

/** The place a share of the way along the stroke, from 0 to 1. The middle of the word is at zero. */
export function along(u: number): Pt {
  const to = Math.min(1, Math.max(0, u)) * LENGTH
  let lo = 0, hi = far.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (far[mid]! <= to) lo = mid
    else hi = mid
  }
  const k = (to - far[lo]!) / (far[hi]! - far[lo]! || 1), a = line[lo]!, b = line[hi]!
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }
}
