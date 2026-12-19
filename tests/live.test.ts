import { describe, expect, it } from 'vitest'
import { cleanName, read } from '@/lib/live/protocol'

describe('names', () => {
  it.each([['  Ana   Maria ', 'Ana Maria'], ["O'Neil", "O'Neil"], ['J. Smith', 'J. Smith'], ['José', 'José'], ['سارة', 'سارة'], ['Ｍax', 'Max'], ['李雷', '李雷']])('keeps %s', (a, b) => expect(cleanName(a)).toBe(b))
  it.each(['', '   ', '...', 'Joel', 'JOEL', 'Agent', 'evil.com', 'http://x', 'call 0501234567', '<b>x</b>', 'a\u202Eb', 'a\u200Bb', 'J\u043Eel', 'x'.repeat(21), 'Z\u0351\u0352\u0353\u0354', null, 42, {}])('refuses %j', (v) => expect(cleanName(v)).toBeNull())
})

describe('messages from strangers', () => {
  it('reads the ones it knows', () => {
    expect(read('{"t":"at","s":"top","c":"joel","x":0.5,"y":2}')).toEqual({ t: 'at', s: 'top', c: 'joel', x: 0.5, y: 1 })
    expect(read('{"t":"move","s":"opus","c":"pd.1","x":-9,"y":0.33333333}')).toEqual({ t: 'move', s: 'opus', c: 'pd.1', x: -1, y: 0.3333 })
    expect(read('{"t":"name","name":" Ana "}')).toEqual({ t: 'name', name: 'Ana' })
    expect(read('{"t":"tidy","s":"skills","extra":"gone"}')).toEqual({ t: 'tidy', s: 'skills' })
  })
  it.each(['', 'null', '[]', '{', '{"t":"say","text":"hi"}', '{"t":"at","s":"nope","x":0,"y":0}', '{"t":"at","s":"top","x":"0","y":0}', '{"t":"at","s":"top","x":1e999,"y":0}', '{"t":"at","s":"top","c":"\\"]<x","x":0,"y":0}', '{"t":"move","s":"top","x":0,"y":0}', '{"t":"name","name":"Joel"}', `{"t":"away","x":"${'x'.repeat(200)}"}`, new ArrayBuffer(4)])('refuses %j', (v) => expect(read(v)).toBeNull())
})
