import type { Say, Section } from './protocol'

/** Between the canvases and the room, so neither has to know about the other. */
type Shared = { carry(id: string, x: number, y: number, done: boolean): void; release(id: string): void; layout(how: 'glide'): void }

const stages = new Map<string, Shared>()
let tell: ((m: Say) => void) | null = null

export const share = {
  /** Steps others have moved on the big canvas. It may load after the news does. */
  kept: new Map<string, [x: number, y: number]>(),
  join(section: string, stage: Shared) {
    stages.set(section, stage)
    return () => {
      if (stages.get(section) === stage) stages.delete(section)
    }
  },
  stage: (s: Section) => stages.get(s),
  /** Answers differ from visitor to visitor, because questions are private. Those cards never travel. */
  common: (card: string) => !/^a\d$/.test(card),
  say: (m: { t: 'move' | 'drop'; s: string; c: string; x: number; y: number } | { t: 'tidy'; s: string }) => tell?.(m as Say),
  listen(f: ((m: Say) => void) | null) {
    tell = f
  },
}
