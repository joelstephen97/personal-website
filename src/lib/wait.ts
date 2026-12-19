import { still } from './canvas/loop'

/** A pause in a sequence. Someone who asked for less motion doesn't have to sit through it. */
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, still() ? 0 : ms))
