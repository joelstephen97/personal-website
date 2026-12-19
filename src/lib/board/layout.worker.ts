import { build } from './flow'

/** Works out where every step goes, away from the thread that answers the mouse. */
onmessage = (e: MessageEvent<{ id: number; base: number }>) => {
  const from = performance.now(), flow = build(e.data.base)
  postMessage({ id: e.data.id, flow, ms: performance.now() - from }, { transfer: [flow.x, flow.y, flow.hx, flow.hy, flow.lines].map((a) => a.buffer as ArrayBuffer) })
}
