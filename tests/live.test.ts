import { describe, expect, it } from 'vitest'
import { advice, check, cleanName, typed } from '@/lib/live/name'
import { edge, row } from '@/lib/live/edge'
import { GROUP, pace, read } from '@/lib/live/protocol'

describe('names', () => {
  it.each([['  Ana   Maria ', 'Ana Maria'], ["O'Neil", "O'Neil"], ['J. Smith', 'J. Smith'], ['José', 'José'], ['سارة', 'سارة'], ['Ｍax', 'Max'], ['李雷', '李雷'], ['Sam 2', 'Sam 2'], ['R2D2', 'R2D2'], ['Joel', 'Joel (visitor)'], ['AGENT', 'AGENT (visitor)'], ['Joel (visitor)', 'Joel (visitor)'], ['Νίκος', 'Νίκος']])('keeps %s', (a, b) => expect(cleanName(a)).toBe(b))
  it.each(['', '   ', '...', '42', 'Ana (friend)', 'evil.com', 'http://x', 'call 0501234567', '<b>x</b>', 'a\u202Eb', 'a\u200Bb', 'J\u043Eel', 'x'.repeat(21), 'Z\u0351\u0352\u0353\u0354', null, 42, {}])('refuses %j', (v) => expect(cleanName(v)).toBeNull())
})

describe('names that look like mine or the agent', () => {
  it.each(['J0el', 'joe1', 'JoeI', 'Jóel', 'J.o.e.l', 'J o e l', 'Joel-', 'Joel 2', 'Joel S', 'J0el Stephen', 'JoelStephen', '5tephen', 'Ag3nt', '4dmin', '\u0408\u043E\u0435\u04CF'])('%s is marked', (v) => {
    const name = cleanName(v)
    if (name) expect(name).toMatch(/ \(visitor\)$/)
  })
  it.each(['Joelle', 'Noel', 'Sam 2', 'Stephanie', 'Yousef', 'Ana S'])('%s is not', (v) => expect(cleanName(v)).toBe(v))
})

describe('typing a name', () => {
  it.each([['Ana<3', 'Ana3'], ['  Sam', 'Sam'], ['Sam  2', 'Sam 2'], ['😀Bo', 'Bo'], ['D’Arcy', "D'Arcy"], ['x'.repeat(40), 'x'.repeat(20)], ['a\u202Eb', 'ab'], ['سارة!', 'سارة']])('%s becomes %s', (a, b) => expect(typed(a)).toBe(b))
  it.each([['42', 'letter'], ['evil.com', 'link'], ['Call 0501234', 'number'], ['J\u043Eel', 'mixed']])('%s is refused for being a %s', (v, why) => {
    expect(check(v)).toEqual({ why })
    expect(advice[why as keyof typeof advice]).toMatch(/\.$/)
  })
})

describe('a crowd', () => {
  it('sends less the more people there are', () => {
    const all = [2, 10, GROUP, 200, 1000].map(pace)
    expect(all).toEqual([...all].sort((a, b) => a - b))
    expect(pace(1000)).toBeGreaterThanOrEqual(500)
  })
})

describe('messages from strangers', () => {
  it('reads the ones it knows', () => {
    expect(read('{"t":"at","s":"top","c":"joel","x":0.5,"y":2}')).toEqual({ t: 'at', s: 'top', c: 'joel', x: 0.5, y: 1 })
    expect(read('{"t":"move","s":"opus","c":"pd.1","x":-9,"y":0.33333333}')).toEqual({ t: 'move', s: 'opus', c: 'pd.1', x: -1, y: 0.3333 })
    expect(read('{"t":"name","name":" Ana "}')).toEqual({ t: 'name', name: 'Ana' })
    expect(read('{"t":"see","s":["opus","nope","top",7]}')).toEqual({ t: 'see', s: ['top', 'opus'] })
    expect(read('{"t":"tidy","s":"skills","extra":"gone"}')).toEqual({ t: 'tidy', s: 'skills' })
  })
  it.each(['', 'null', '[]', '{', '{"t":"say","text":"hi"}', '{"t":"at","s":"nope","x":0,"y":0}', '{"t":"at","s":"top","x":"0","y":0}', '{"t":"at","s":"top","x":1e999,"y":0}', '{"t":"at","s":"top","c":"\\"]<x","x":0,"y":0}', '{"t":"move","s":"top","x":0,"y":0}', '{"t":"see","s":"top"}', '{"t":"see"}', `{"t":"away","x":"${'x'.repeat(200)}"}`, new ArrayBuffer(4)])('refuses %j', (v) => expect(read(v)).toBeNull())
})

describe('people who are off the screen', () => {
  const f = { l: 10, t: 10, r: 990, b: 590 }
  it('are pointed at from the nearest edge', () => {
    expect(edge({ x: 400, y: 3000 }, f)).toEqual({ x: 400, y: 590, turn: Math.PI / 2, side: 'down' })
    expect(edge({ x: 400, y: -900 }, f)).toEqual({ x: 400, y: 10, turn: -Math.PI / 2, side: 'up' })
    expect(edge({ x: 1500, y: 300 }, f)).toEqual({ x: 990, y: 300, turn: 0, side: 'level' })
    const corner = edge({ x: 1090, y: 690 }, f)
    expect([corner.x, corner.y]).toEqual([990, 590])
    expect(corner.turn).toBeCloseTo(Math.PI / 4)
  })
  it('get pins that stay on the screen and never overlap', () => {
    for (const xs of [[500, 500, 500], [0, 5, 2], [980, 990, 985], [100, 900, 110]]) {
      const at = row(xs.map((x) => ({ x, w: 150 })), 10, 990)
      const sorted = [...at].sort((a, b) => a - b)
      expect(sorted[0]).toBeGreaterThanOrEqual(10)
      expect(sorted.at(-1)! + 150).toBeLessThanOrEqual(990)
      sorted.slice(1).forEach((x, i) => expect(x - sorted[i]!).toBeGreaterThanOrEqual(158))
    }
  })
})
