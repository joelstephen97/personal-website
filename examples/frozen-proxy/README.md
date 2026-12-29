# A connection that looks open and delivers nothing

The tool behind [The WebSocket that looked open](https://joelstephen.vercel.app/writing/dead-websocket). It sits between a browser and a server, and freezes everything in between when you press Enter. Neither side is told. Press Enter again to thaw it.

```bash
node proxy.mjs 9000 8080   # listens on 9000, passes on to 8080
```

Point the page at port 9000, freeze it, and type. `readyState` stays at 1.
