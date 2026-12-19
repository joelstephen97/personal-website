'use client'
import { useSyncExternalStore } from 'react'

const here = () => Math.floor(Date.now() / 60_000)
const tick = (f: () => void) => {
  const id = setInterval(f, 1000)
  return () => clearInterval(id)
}
/** Abu Dhabi is four hours ahead of UTC all year round. */
const AHEAD = 240

/** What time it is there, and what that means for someone who wants to call. */
export function Clock() {
  const now = useSyncExternalStore(tick, here, () => 0)
  if (!now) return <p className="mt-3 h-6" />
  const at = new Date(now * 60_000), time = at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' })
  const diff = (AHEAD + at.getTimezoneOffset()) / 60, far = Math.abs(diff)
  return (
    <p className="tnum mt-3 flex h-6 items-center gap-2 text-[1.0625rem] font-[600]">
      <time>{time}</time>
      <span className="font-[500] text-muted-foreground">{far ? `${far} ${far === 1 ? 'hour' : 'hours'} ${diff > 0 ? 'ahead of' : 'behind'} you` : 'the same time as yours'}</span>
    </p>
  )
}
