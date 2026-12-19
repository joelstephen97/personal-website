import { DurableObject } from 'cloudflare:workers'
import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from 'obscenity'
import { GROUP, read, type Hear, type Say, type Section, type Spot } from '../../src/lib/live/protocol'
import { isCounted, type Counted } from '../../src/lib/live/tally'

type Env = { ROOM: DurableObjectNamespace<Room>; LOBBY: DurableObjectNamespace<Lobby>; TALLY: DurableObjectNamespace<Tally>; ORIGINS: string }
/** What is remembered about someone, only while they are connected. */
type Seat = { id: number; name?: string; at?: Spot; see: Section[]; holds?: string; until?: number }
/** The same, and what is only needed while the room is awake. */
type Person = { seat: Seat; ws: WebSocket; left: number; spoke: number; named: number; eyes: string; own: string[] }
/** Something to tell. With a section, only the people looking at it hear it. */
type News = { from: number; s?: Section; text: string }

const rude = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers })
/** Messages a second, with room for a short burst. */
const RATE = 25, BURST = 50
/** Everything that happens within this long goes out as one message. */
const BEAT = 66
/** A card nobody has moved for this long is free again, even if the message that let go of it was lost. */
const HOLD = 4000
const ROOMS = 200
/** How many moved steps a room remembers. */
const STEPS = 300

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url), ours = env.ORIGINS.split(',').includes(req.headers.get('origin') ?? 'none')
    if (pathname === '/count' && req.method === 'POST') {
      if (!ours) return new Response(null, { status: 403 })
      if (Number(req.headers.get('content-length') ?? 99) > 40) return new Response(null, { status: 413 })
      const what = await req.text()
      if (!isCounted(what)) return new Response(null, { status: 400 })
      await env.TALLY.get(env.TALLY.idFromName('tally')).add(what)
      return new Response(null, { status: 204 })
    }
    if (pathname !== '/live') return new Response(null, { status: 404 })
    if (req.headers.get('upgrade') !== 'websocket') return new Response(null, { status: 426 })
    if (!ours) return new Response(null, { status: 403 })
    const lobby = env.LOBBY.get(env.LOBBY.idFromName('lobby'))
    // Many people can arrive at once, so a room may fill up between being picked and being entered.
    for (let i = 0; i < 4; i++) {
      const { room, all } = await lobby.seat()
      if (room < 0) break
      const res = await env.ROOM.get(env.ROOM.idFromName(`room-${room}`)).fetch(`https://room/?room=${room}&all=${all}`, { headers: { upgrade: 'websocket' } })
      if (res.status === 101) return res
    }
    return new Response(null, { status: 503 })
  },
} satisfies ExportedHandler<Env>

/** One number per day for each thing the site counts. There is no way to read it from outside: it is for the Cloudflare dashboard. */
export class Tally extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS counts (day TEXT, what TEXT, n INTEGER, PRIMARY KEY (day, what))')
  }

  add(what: Counted) {
    const day = new Date().toISOString().slice(0, 10), { sql } = this.ctx.storage
    // Far more than the site sees in a day. Beyond it somebody is playing, and the free allowance is worth keeping.
    if (Number(sql.exec('SELECT COALESCE(SUM(n), 0) AS n FROM counts WHERE day = ?', day).one().n) >= 5000) return
    sql.exec('INSERT INTO counts VALUES (?, ?, 1) ON CONFLICT (day, what) DO UPDATE SET n = n + 1', day, what)
  }
}

/** Shows people to a room and knows how many there are in all. It keeps no list of them, only a number per room. */
export class Lobby extends DurableObject<Env> {
  #rooms: number[] = []

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    // After a sleep the numbers are gone, so it goes round and asks. Rooms fill from the first, so a few empty ones mean the end.
    void ctx.blockConcurrencyWhile(async () => {
      for (let i = 0, empty = 0; i < ROOMS && empty < 3; i++) {
        const n = await env.ROOM.get(env.ROOM.idFromName(`room-${i}`)).size()
        this.#rooms[i] = n
        empty = n ? 0 : empty + 1
      }
    })
  }

  seat() {
    let room = this.#rooms.findIndex((n) => n < GROUP)
    if (room < 0) room = this.#rooms.length < ROOMS ? this.#rooms.length : -1
    if (room >= 0) this.#rooms[room] = (this.#rooms[room] ?? 0) + 1
    return { room, all: this.#all() }
  }

  /** A room says how many it holds, and hears how many there are in all. */
  count(room: number, n: number) {
    this.#rooms[room] = n
    return this.#all()
  }

  #all() {
    return this.#rooms.reduce((a, n) => a + n, 0)
  }
}

/** Up to thirty people who see each other. It passes news on in one small bundle per beat. All it stores is where steps on the big canvas were moved to, until the last person leaves. */
export class Room extends DurableObject<Env> {
  #people = new Map<WebSocket, Person>()
  #room = -1
  #all = 1
  #asked = 0

  #news: News[] = []
  /** Places change constantly and only the last one matters, so there is one per person. */
  #places = new Map<number, News>()
  #moves = new Map<number, News>()
  #beat: ReturnType<typeof setTimeout> | null = null
  /** Steps moved on the big canvas. Kept while anyone is here, so whoever comes later sees the same. */
  #moved = new Map<string, [number, number]>()
  #saving: ReturnType<typeof setTimeout> | null = null

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    // Back from sleep: what each person told us is still attached to their connection.
    for (const ws of ctx.getWebSockets()) {
      const kept = ws.deserializeAttachment() as { seat: Seat; room: number; all: number } | null
      if (!kept || ws.readyState !== WebSocket.OPEN) continue
      this.#room = kept.room
      this.#all = kept.all
      this.#people.set(ws, this.#person(ws, kept.seat))
    }
    this.#look()
    void ctx.blockConcurrencyWhile(async () => {
      if (this.#people.size) this.#moved = new Map(await ctx.storage.get<[string, [number, number]][]>('moved'))
    })
  }

  #person = (ws: WebSocket, seat: Seat): Person => ({ ws, seat, left: BURST, spoke: Date.now(), named: 0, eyes: '', own: [] })

  size() {
    return this.#people.size
  }

  override async fetch(req: Request) {
    if (this.#people.size >= GROUP) {
      void this.#ask(true)
      return new Response(null, { status: 409 })
    }
    const at = new URL(req.url).searchParams
    this.#room = Number(at.get('room'))
    const { 0: theirs, 1: ours } = new WebSocketPair()
    this.ctx.acceptWebSocket(ours)
    // The lowest free number, so names and colours stay distinct for as long as possible.
    const taken = new Set([...this.#people.values()].map((p) => p.seat.id))
    let id = 0
    while (taken.has(id)) id++
    const here = [...this.#people.values()].map(({ seat: s }) => ({ id: s.id, name: s.name, at: s.at }))
    const p = this.#person(ours, { id, see: [] })
    this.#people.set(ours, p)
    this.#keep(p)
    ours.send(JSON.stringify({ t: 'hello', you: id, here, all: Number(at.get('all')) } satisfies Hear))
    this.#tell(id, { t: 'join', id })
    this.#count(Number(at.get('all')))
    return new Response(null, { status: 101, webSocket: theirs })
  }

  override webSocketMessage(ws: WebSocket, text: string | ArrayBuffer) {
    const p = this.#people.get(ws)
    if (!p) return
    const quick = this.#may(p)
    const said = read(text)
    if (!said) return
    // Letting go always counts, however busy things are. Otherwise the card would stay held.
    if (!quick && said.t !== 'drop' && said.t !== 'away') return
    if (Date.now() - this.#asked > Math.min(60_000, Math.max(10_000, this.#all * 100))) void this.#ask()
    this.#hear(p, said)
  }

  #hear(p: Person, said: Say) {
    const { seat } = p, { id } = seat
    switch (said.t) {
      case 'see': {
        const fresh = said.s.filter((s) => !seat.see.includes(s))
        seat.see = said.s
        // Whoever scrolls to a section gets the people who are already there.
        for (const { seat: o } of this.#people.values()) if (o !== seat && o.at && fresh.includes(o.at.s)) p.own.push(JSON.stringify({ t: 'at', id: o.id, ...o.at }))
        if (fresh.includes('board') && this.#moved.size) p.own.push(JSON.stringify({ t: 'moved', all: [...this.#moved].map(([c, [x, y]]) => [c, x, y]) } satisfies Hear))
        this.#look()
        this.#keep(p)
        return this.#soon()
      }
      case 'name': {
        const why = rude.hasMatch(said.name) ? 'rude' : Date.now() - p.named < 800 ? 'soon' : null
        p.own.push(JSON.stringify(why ? { t: 'no', why } : { t: 'yes', name: said.name }))
        if (!why) {
          seat.name = said.name
          p.named = Date.now()
          this.#tell(id, { t: 'name', id, name: said.name })
        }
        this.#keep(p)
        return this.#soon()
      }
      case 'at': {
        // A change of section is news to everyone. The rest only to people who can see it.
        const all = seat.at?.s !== said.s || (this.#places.has(id) && !this.#places.get(id)!.s)
        this.#place(seat, said)
        this.#places.set(id, { from: id, s: all ? undefined : said.s, text: JSON.stringify({ ...said, id }) })
        return this.#soon()
      }
      case 'tap':
        this.#place(seat, said)
        return this.#tell(id, { ...said, id }, said.s)
      case 'away':
        seat.at = undefined
        this.#places.delete(id)
        return this.#tell(id, { t: 'away', id })
      case 'tidy':
        return this.#tell(id, { ...said, id })
      case 'move':
      case 'drop': {
        // Only one person can hold a card, and a person holds only one card.
        const card = `${said.s}/${said.c}`, now = Date.now()
        for (const { seat: o } of this.#people.values()) if (o !== seat && o.holds === card && (o.until ?? 0) > now) return
        seat.holds = said.t === 'move' ? card : undefined
        seat.until = now + HOLD
        if (said.t === 'move') {
          this.#moves.set(id, { from: id, s: said.s, text: JSON.stringify({ ...said, id }) })
          return this.#soon()
        }
        // Where a card ends up matters to everyone, whatever they are looking at now.
        this.#moves.delete(id)
        if (said.s === 'board') this.#remember(said.c, said.x, said.y)
        return this.#tell(id, { ...said, id })
      }
    }
  }

  /** The oldest is forgotten first. Saved in one piece, at most every few seconds. */
  #remember(c: string, x: number, y: number) {
    this.#moved.delete(c)
    this.#moved.set(c, [x, y])
    if (this.#moved.size > STEPS) this.#moved.delete(this.#moved.keys().next().value!)
    this.#saving ??= setTimeout(() => {
      this.#saving = null
      // Over the daily allowance it is only kept in memory, which is good enough.
      if (this.#people.size) void this.ctx.storage.put('moved', [...this.#moved]).catch(() => {})
    }, 4000)
  }

  #place(seat: Seat, { s, c, x, y }: Spot) {
    seat.at = { s, ...(c && { c }), x, y }
  }

  override webSocketClose(ws: WebSocket) {
    this.#gone(ws)
  }
  override webSocketError(ws: WebSocket) {
    this.#gone(ws)
  }
  #gone(ws: WebSocket) {
    const p = this.#people.get(ws)
    if (!p) return
    this.#people.delete(ws)
    ws.serializeAttachment(null)
    if (!this.#people.size && this.#moved.size) {
      this.#moved.clear()
      this.ctx.waitUntil(this.ctx.storage.delete('moved').catch(() => false))
    }
    const { id } = p.seat
    this.#places.delete(id)
    this.#moves.delete(id)
    this.#tell(id, { t: 'leave', id })
    this.#look()
    this.#count(this.#all - 1)
    this.ctx.waitUntil(this.#ask(true))
  }

  /** Tells each person which sections others can see, so nobody sends what nobody would look at. */
  #look() {
    const crowd = new Map<Section, number>()
    for (const { seat } of this.#people.values()) for (const s of seat.see) crowd.set(s, (crowd.get(s) ?? 0) + 1)
    for (const p of this.#people.values()) {
      const s = [...crowd].filter(([k, n]) => n > (p.seat.see.includes(k) ? 1 : 0)).map(([k]) => k).sort()
      if (p.eyes === (p.eyes = s.join())) continue
      p.own.push(JSON.stringify({ t: 'eyes', s } satisfies Hear))
      this.#soon()
    }
  }

  #count(all: number) {
    const n = Math.max(all, this.#people.size)
    if (n === this.#all) return
    this.#all = n
    this.#tell(-1, { t: 'all', n })
  }
  /** Other rooms fill and empty too, so the total is checked with the lobby now and then. */
  async #ask(now = false) {
    if (this.#room < 0 || (!now && Date.now() - this.#asked < 5000)) return
    this.#asked = Date.now()
    try {
      this.#count(await this.env.LOBBY.get(this.env.LOBBY.idFromName('lobby')).count(this.#room, this.#people.size))
    } catch {
      // The count can wait for the next time.
    }
  }

  #may(p: Person) {
    const now = Date.now()
    p.left = Math.min(BURST, p.left + ((now - p.spoke) / 1000) * RATE) - 1
    p.spoke = now
    if (p.left < -300) p.ws.close(1008, 'too fast')
    return p.left >= 0
  }

  #keep({ ws, seat }: Person) {
    ws.serializeAttachment({ seat, room: this.#room, all: this.#all })
  }

  #tell(from: number, what: Hear, s?: Section) {
    this.#news.push({ from, s, text: JSON.stringify(what) })
    this.#soon()
  }
  /** The timer only runs while there is news, so a quiet room can sleep. */
  #soon() {
    this.#beat ??= setTimeout(() => this.#flush(), BEAT)
  }
  #flush() {
    this.#beat = null
    const news = [...this.#news, ...this.#places.values(), ...this.#moves.values()]
    const spoke = new Set(news.map((n) => n.from))
    this.#news = []
    this.#places.clear()
    this.#moves.clear()
    for (const p of this.#people.values()) {
      const mine = p.own
      for (const n of news) if (n.from !== p.seat.id && (!n.s || p.seat.see.includes(n.s))) mine.push(n.text)
      p.own = []
      if (spoke.has(p.seat.id)) this.#keep(p)
      if (!mine.length) continue
      try {
        p.ws.send(`[${mine.join()}]`)
      } catch {
        // It closed a moment ago. Its own close event tidies up.
      }
    }
  }
}
