import { called, colour } from '@/lib/live/person'
import { aim, places, start, watch, who } from '@/lib/live/room'
import { share } from '@/lib/live/share'
import type { Board } from './board'

/** Around a step, this far in each direction. A pointer is told as a place near a step, so it fits any number of steps. */
const AROUND = 1400
const idOf = (c?: string) => (c && /^s\d+$/.test(c) ? Number(c.slice(1)) : -1)
const part = (v: number) => Math.round(v * 1e4) / 1e4
const near = (v: number) => part(Math.min(1, Math.max(0, v / AROUND + 0.5)))

/** Other people on the big canvas: their cursors, and the steps they move. */
export function connect(board: Board) {
  const stop = start()
  const leave = share.join('board', {
    carry: (c, x, y) => {
      const i = idOf(c)
      if (i >= 0) board.carry(i, x, y)
    },
    release: () => {},
    layout: () => {},
  })
  for (const [c, [x, y]] of share.kept) if (idOf(c) >= 0) board.carry(idOf(c), x, y)

  const see = (id: number) => {
    const at = places.get(id), guest = who(id), i = idOf(at?.c)
    if (!guest || at?.s !== 'board' || i < 0 || i >= board.flow.base) {
      if (board.people.delete(id)) board.wake()
      return
    }
    const to = { x: board.flow.x[i]! + (at.x - 0.5) * AROUND, y: board.flow.y[i]! + (at.y - 0.5) * AROUND }
    const hue = getComputedStyle(board.el).getPropertyValue(colour(id).slice(4, -1)).trim(), name = called(guest), known = board.people.get(id)
    if (known) Object.assign(known, { to, hue, name, on: true })
    else board.people.set(id, { ...to, to, hue, name, on: true })
    board.wake()
  }
  const quit = watch(({ id }) => see(id))
  // People who leave say nothing about it, so the list is checked now and then.
  const check = setInterval(() => {
    for (const id of board.people.keys()) if (id >= 0) see(id)
  }, 1500)

  board.onPoint = (p) => {
    if (!p) return aim(null)
    const i = board.nearest(p)
    if (i >= 0) aim({ s: 'board', c: `s${i}`, x: near(p.x - board.flow.x[i]!), y: near(p.y - board.flow.y[i]!) })
  }
  board.onMove = (ids, done) => {
    // Steps added here are only here. A handful at a time is plenty to share.
    for (const i of ids.filter((id) => id < board.flow.base).slice(0, done ? 20 : 1)) {
      const { x, y } = board.offset(i)
      if (Math.abs(x) <= 1 && Math.abs(y) <= 1) share.say({ t: done ? 'drop' : 'move', s: 'board', c: `s${i}`, x: part(x), y: part(y) })
    }
  }
  return () => {
    quit()
    clearInterval(check)
    leave()
    stop?.()
  }
}
