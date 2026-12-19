import { DurableObject } from 'cloudflare:workers'
import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from 'obscenity'
import { read, type Hear, type Say, type Spot } from '../../src/lib/live/protocol'

type Env = { ROOM: DurableObjectNamespace<Room>; ORIGINS: string }
/** What is remembered about someone, only while they are connected. */
type Seat = { id: number; name?: string; named?: number; at?: Spot; holds?: string; until?: number }

const rude = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers })
const MOST = 40
/** Messages a second, with room for a short burst. */
const RATE = 30, BURST = 60
/** A card nobody has moved for this long is free again, even if the message that let go of it was lost. */
const HOLD = 4000

export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname !== '/live') return new Response(null, { status: 404 })
    if (req.headers.get('upgrade') !== 'websocket') return new Response(null, { status: 426 })
    if (!welcome(req.headers.get('origin') ?? '', env.ORIGINS)) return new Response(null, { status: 403 })
    return env.ROOM.get(env.ROOM.idFromName('page')).fetch(req)
  },
} satisfies ExportedHandler<Env>

/** An exact address, or one with a star in it for this project's previews. */
function welcome(origin: string, list: string) {
  return list.split(',').some((o) => {
    const [start = '', end] = o.split('*')
    if (end === undefined) return origin === o
    return origin.startsWith(start) && origin.endsWith(end) && /^[a-z0-9-]+$/.test(origin.slice(start.length, -end.length))
  })
}

/** Everyone on the page. It passes messages on, and stores nothing. */
export class Room extends DurableObject<Env> {
  #spent = new Map<WebSocket, { left: number; at: number }>()

  override async fetch() {
    const { 0: theirs, 1: ours } = new WebSocketPair()
    const seats = this.#seats()
    this.ctx.acceptWebSocket(ours)
    if (seats.length >= MOST) {
      ours.send(JSON.stringify({ t: 'full' } satisfies Hear))
      ours.close(1013, 'full')
      return new Response(null, { status: 101, webSocket: theirs })
    }
    // The lowest free number, so names and colours stay distinct for as long as possible.
    const taken = new Set(seats.map(([, s]) => s.id))
    let id = 0
    while (taken.has(id)) id++
    ours.serializeAttachment({ id } satisfies Seat)
    ours.send(JSON.stringify({ t: 'hello', you: id, here: seats.map(([, s]) => ({ id: s.id, name: s.name, at: s.at })) } satisfies Hear))
    this.#tell(ours, { t: 'join', id })
    return new Response(null, { status: 101, webSocket: theirs })
  }

  override webSocketMessage(ws: WebSocket, text: string | ArrayBuffer) {
    const seat = ws.deserializeAttachment() as Seat | null
    if (!seat) return
    const quick = this.#may(ws)
    const said = read(text)
    // Letting go always counts, however busy things are. Otherwise the card would stay held.
    if (!said || (!quick && said.t !== 'drop' && said.t !== 'away') || !this.#allowed(ws, seat, said)) return
    if (said.t === 'name') {
      if ((seat.named ?? 0) > Date.now() - 2000 || rude.hasMatch(said.name)) return
      seat.name = said.name
      seat.named = Date.now()
    }
    if (said.t === 'at' || said.t === 'tap') {
      const { t: _, ...at } = said
      seat.at = at
    } else if (said.t === 'away') seat.at = undefined
    ws.serializeAttachment(seat)
    this.#tell(ws, { ...said, id: seat.id })
  }

  override webSocketClose(ws: WebSocket) {
    this.#gone(ws)
  }
  override webSocketError(ws: WebSocket) {
    this.#gone(ws)
  }

  /** Only one person can hold a card, and a person holds only one card. */
  #allowed(ws: WebSocket, seat: Seat, said: Say) {
    if (said.t !== 'move' && said.t !== 'drop') return true
    const card = `${said.s}/${said.c}`
    if (this.#seats().some(([o, s]) => o !== ws && s.holds === card && (s.until ?? 0) > Date.now())) return false
    seat.holds = said.t === 'move' ? card : undefined
    seat.until = Date.now() + HOLD
    return true
  }

  #may(ws: WebSocket) {
    const now = Date.now()
    const b = this.#spent.get(ws) ?? { left: BURST, at: now }
    b.left = Math.min(BURST, b.left + ((now - b.at) / 1000) * RATE) - 1
    b.at = now
    this.#spent.set(ws, b)
    if (b.left < -300) ws.close(1008, 'too fast')
    return b.left >= 0
  }

  #seats() {
    return this.ctx.getWebSockets().flatMap((ws): [WebSocket, Seat][] => {
      const s = ws.readyState === WebSocket.OPEN ? (ws.deserializeAttachment() as Seat | null) : null
      return s ? [[ws, s]] : []
    })
  }

  #tell(from: WebSocket, what: Hear) {
    const text = JSON.stringify(what)
    for (const [ws] of this.#seats()) {
      if (ws === from) continue
      try {
        ws.send(text)
      } catch {
        // It closed a moment ago. Its own close event tidies up.
      }
    }
  }

  #gone(ws: WebSocket) {
    this.#spent.delete(ws)
    const seat = ws.deserializeAttachment() as Seat | null
    if (!seat) return
    ws.serializeAttachment(null)
    this.#tell(ws, { t: 'leave', id: seat.id })
  }
}
