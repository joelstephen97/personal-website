# A connection that looks open and delivers nothing

The tool behind [The WebSocket that was open and dead](https://joelstephen.dev/writing/dead-websocket). It sits between a browser and a server, and freezes everything in between when you press Enter. Neither side is told. Press Enter again to thaw it.

```bash
node proxy.mjs 9000 8080   # listens on 9000, passes on to 8080
```

Point the page at port 9000, freeze it, and type. `readyState` stays at 1.

`client.mjs` is the other half: a small WebSocket that expects an answer to everything it sends. When it waits too long, it opens a new connection and sends the unanswered edits again. Your server has to send the `id` of each edit back, and apply an `id` only once.

```js
import { connect } from './client.mjs'

const line = connect('ws://127.0.0.1:9000', { patience: 20_000, onState: console.log })
line.send({ rename: 'step-1', to: 'Check the invoice' })
```
