import { useSyncExternalStore } from 'react'
import type { Match } from './ask/job'

/** The job post someone pasted, shared between the question box and the skills. It never leaves the page. */
export type Job = Match

let job: Job | null = null
const listeners = new Set<() => void>()

export function setJob(next: Job) {
  job = next
  for (const f of listeners) f()
}
export const useJob = () => useSyncExternalStore((f) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}, () => job, () => null)
