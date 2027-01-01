// A WebSocket that expects an answer to everything it sends. The server has to send the `id` of each edit back,
// and must apply an edit it has seen before only once.
export function connect(url, { patience = 20_000, onState = () => {} } = {}) {
  const waiting = new Map()
  let socket, timer

  const expect = () => { clearTimeout(timer); timer = waiting.size && setTimeout(open, patience) }

  function open() {
    // The old one is not trusted any more, even if it says it is open.
    socket?.close()
    onState('connecting')
    const mine = socket = new WebSocket(url)
    mine.onopen = () => { onState('online'); waiting.forEach((text) => mine.send(text)); expect() }
    mine.onmessage = ({ data }) => { waiting.delete(JSON.parse(data).id); expect() }
    mine.onclose = () => { if (mine === socket) setTimeout(() => mine === socket && open(), 1000) }
    // A connection that never opens gets the same patience.
    clearTimeout(timer)
    timer = setTimeout(open, patience)
  }
  open()

  return {
    send(edit) {
      const id = crypto.randomUUID(), text = JSON.stringify({ id, edit })
      waiting.set(id, text)
      if (socket.readyState === WebSocket.OPEN) socket.send(text)
      if (!timer) expect()
    },
    waiting: () => waiting.size,
  }
}
