import { describe, expect, it } from 'vitest'
import { advice, check, cleanName, typed } from '@/lib/live/name'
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
