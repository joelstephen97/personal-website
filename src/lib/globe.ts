import { emirates } from '@/content/emirates'
import { land, type Land } from '@/content/land'
import { run } from './canvas/loop'

/**
 * The dotted paper of this site, rolled up into the earth.
 * Plain WebGL: every dot is one point, and the graphics card does all of the moving. Nothing is drawn while nothing moves.
 */
const DEG = Math.PI / 180
/** The middle of Abu Dhabi island, and of the city of Dubai, as OpenStreetMap has them. */
export const ABU_DHABI = { lon: 54.3941, lat: 24.4688 }
export const DUBAI = { lon: 55.2924, lat: 25.2647 }
export type Place = { lon: number; lat: number }

/** What the camera sees. `r` is the radius of the earth in pixels, `x` and `y` its middle on the canvas, `curl` goes from flat paper (0) to a ball (1), and `glass` says how far the magnifier is open. */
export type View = { lon: number; lat: number; r: number; x: number; y: number; curl: number; glass: number }
export type Colours = { dot: string; land: string; here: string; there: string }
/** A round piece of the canvas that shows one place much closer: its middle, its size, and the radius of the earth inside it. */
export type Glass = Place & { x: number; y: number; size: number; r: number }

/* ---- The dots ---- */

/** Unpacks the runs: 0 is sea, 1 land, 2 the emirate of Abu Dhabi, 3 the emirate of Dubai, 4 Abu Dhabi island. */
export function cells(g: Land) {
  const bytes = Uint8Array.from(atob(g.runs), (c) => c.charCodeAt(0)), out = new Uint8Array(g.cols * g.rows)
  for (let i = 0, at = 0; i < bytes.length;) {
    const kind = bytes[i]! & 7
    let n = bytes[i++]! >> 3
    if (n === 31) {
      n = bytes[i]! | (bytes[i + 1]! << 8)
      i += 2
    }
    out.fill(kind, at, at + n)
    at += n
  }
  return out
}
/** What lies at a place, according to one of the grids. */
export function lookup(g: Land) {
  const kinds = cells(g)
  return ({ lon, lat }: Place) => {
    const c = Math.floor((lon - g.lon) / g.wide), r = Math.floor((lat - g.lat) / g.step)
    return c < 0 || r < 0 || c >= g.cols || r >= g.rows ? 0 : kinds[r * g.cols + c]!
  }
}
/** The whole earth, as dots of a longitude, a latitude and a kind. */
function world() {
  // Spread like the seeds of a sunflower, so the poles are no more crowded than the equator.
  const at = lookup(land.world), out: number[] = [], N = 26_000, turn = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < N; i++) {
    const lat = Math.asin(1 - (2 * (i + 0.5)) / N) / DEG, lon = (((i * turn) / DEG + 180) % 360) - 180, kind = at({ lon, lat })
    if (kind || i % 3 === 0) out.push(lon, lat, kind)
  }
  return new Float32Array(out)
}
/** Nearer the ground the dots stand in rows, like the paper they came from. The sea needs only a few of them. */
function rows(sea: number, grids: Land[], every = 1) {
  const out = new Float32Array(grids.reduce((n, g) => n + g.cols * g.rows * 3, 0))
  let n = 0
  for (const g of grids) {
    const kinds = cells(g)
    for (let r = 0; r < g.rows; r += every) for (let c = 0; c < g.cols; c += every) {
      const kind = kinds[r * g.cols + c]!
      if (!kind && (r % sea || c % sea)) continue
      out[n++] = g.lon + (c + 0.5) * g.wide
      out[n++] = g.lat + (r + 0.5) * g.step
      out[n++] = kind
    }
  }
  return out.subarray(0, n)
}
/** From the whole earth down to the streets of the two cities. */
const LEVELS = [world, () => rows(1, [land.region]), () => rows(2, [land.gulf]), () => rows(3, [emirates.both]), () => rows(3, [emirates.shore]), () => rows(6, [emirates.abuDhabi, emirates.dubai], 2), () => rows(3, [emirates.abuDhabi, emirates.dubai])]
/** The distance between neighbouring dots in each level, as a share of the radius. */
const GAPS = [Math.sqrt((4 * Math.PI) / 26_000), ...[land.region, land.gulf, emirates.both, emirates.shore].map((g) => g.step * DEG), emirates.abuDhabi.step * 2 * DEG, emirates.abuDhabi.step * DEG]
const ramp = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** Where each level comes in: the radius at which it starts to show, and at which it is all there. */
const STEPS = [[0, 0], [700, 1500], [1500, 2500], [2600, 4000], [16_000, 24_000], [24_000, 34_000], [56_000, 70_000]] as const
/**
 * One level fades into the next. This is the level of detail I use on large canvases, on a planet.
 * The finest one needs three pixels between its dots, or they make patterns of their own, so sharp screens get it sooner.
 */
export const strength = (r: number, dpr = 1) => {
  const steps = STEPS.map(([from, full], i) => i === STEPS.length - 1 ? [from / dpr, full / dpr] as const : [from, full] as const)
  return steps.map(([from, full], i) => {
    const next = steps[i + 1]
    // A level leaves a little after the next has started, so there is never a thin moment in between.
    return (i ? ramp(from, full, r) : 1) * (next ? 1 - ramp(next[0] * 1.15, next[1] * 1.15, r) : 1)
  })
}

/* ---- The drawing ---- */

const VERTEX = `#version 300 es
precision highp float;
in vec3 spot;
uniform vec2 size, middle;
uniform float radius, curl, width, level, near;
uniform vec2 eye;
uniform vec3 sun;
uniform ivec2 paper;
uniform vec3 ink, ground, here, there;
out vec4 colour;
void main() {
  float lon = radians(spot.x - eye.x), lat = radians(spot.y), tilt = radians(eye.y);
  vec3 p = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
  p = vec3(p.x, p.y * cos(tilt) - p.z * sin(tilt), p.y * sin(tilt) + p.z * cos(tilt));
  vec2 ball = middle + radius * vec2(p.x, -p.y);
  // Where this dot lies while the paper is still flat. Several share a place, and only the first is seen.
  int cells = paper.x * paper.y, i = int((uint(gl_VertexID) * 7919u) % uint(cells));
  vec2 flatAt = vec2(float(i % paper.x), float(i / paper.x)) * 24. + 12.;
  float first = gl_VertexID < cells ? 1. : 0.;
  // The middle of the paper lifts first, and the rest is pulled in after it.
  float far = distance(flatAt, middle) / length(size);
  float t = clamp((curl * 1.6 - far * .9) / .7, 0., 1.);
  t = t * t * (3. - 2. * t);
  float spin = (1. - t) * t * 2.4;
  vec2 arm = ball - middle;
  arm = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * arm;
  vec2 at = mix(flatAt, middle + arm, t);
  gl_Position = vec4(at / size * 2. - 1., 0., 1.) * vec4(1, -1, 1, 1);
  float front = smoothstep(-.02, .12, p.z);
  // Real daylight, for this very minute. It matters less and less on the way down.
  float n = radians(spot.x), day = smoothstep(-.12, .22, dot(vec3(cos(lat) * cos(n), cos(lat) * sin(n), sin(lat)), sun));
  float lit = mix(1., mix(.42, 1., day), level);
  // The island I live on stands out from the rest of its emirate.
  float strong = spot.z > 3.5 ? 1. : spot.z > 1.5 ? mix(1., .62, near) : spot.z > .5 ? .62 : .3;
  vec3 c = spot.z > 3.5 ? here : spot.z > 2.5 ? there : spot.z > 1.5 ? here : spot.z > .5 ? ground : ink;
  float a = strong * lit * mix(.1, 1., front);
  colour = vec4(mix(ink, c, t), mix(first * .75, a, t));
  gl_PointSize = width * mix(1., spot.z > .5 ? 1. : .72, t);
}`

const FRAGMENT = `#version 300 es
precision highp float;
in vec4 colour;
uniform float fade;
// The magnifier: its middle and radius, and whether this is the drawing inside it or the one around it.
uniform vec3 glass;
uniform float inside;
out vec4 result;
void main() {
  if (glass.z > 0. && (distance(gl_FragCoord.xy, glass.xy) < glass.z) != (inside > .5)) discard;
  float d = length(gl_PointCoord - .5);
  float a = colour.a * fade * (1. - smoothstep(.36, .5, d));
  result = vec4(colour.rgb * a, a);
}`

/** Which way the sun is, from the clock. Close enough to see where it is night. */
function sunlight(now = new Date()) {
  const day = (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(now.getUTCFullYear(), 0, 0)) / 864e5
  const lat = -23.44 * Math.cos(((day + 10) / 365) * 2 * Math.PI) * DEG
  const lon = -(now.getUTCHours() + now.getUTCMinutes() / 60 - 12) * 15 * DEG
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)] as const
}

/** CSS colours may be in any notation. A canvas turns them into numbers. */
function rgb(css: string) {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  c.fillStyle = css
  c.fillRect(0, 0, 1, 1)
  return Array.from(c.getImageData(0, 0, 1, 1).data.subarray(0, 3), (v) => v / 255) as [number, number, number]
}

/** Sets up the drawing. Null where there is no WebGL, and the page then shows its cards without the globe. */
export function painter(canvas: HTMLCanvasElement) {
  const how: WebGLContextAttributes = { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }
  // Without a graphics card the processor draws every frame. The map is still worth showing there, the flight is not.
  const card = canvas.getContext('webgl2', { ...how, failIfMajorPerformanceCaveat: true }), gl = card ?? canvas.getContext('webgl2', how)
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, text)
    gl.compileShader(s)
    gl.attachShader(program, s)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Globe:', gl.getProgramInfoLog(program))
    return null
  }
  gl.useProgram(program)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const u = { size: at('size'), middle: at('middle'), radius: at('radius'), curl: at('curl'), width: at('width'), level: at('level'), eye: at('eye'), sun: at('sun'), paper: at('paper'), ink: at('ink'), ground: at('ground'), here: at('here'), there: at('there'), near: at('near'), fade: at('fade'), glass: at('glass'), inside: at('inside') }
  const spot = gl.getAttribLocation(program, 'spot')
  const levels: { vao: WebGLVertexArrayObject; n: number }[] = []
  /** A level is made when it is first needed. */
  const level = (i: number) => {
    if (levels[i]) return levels[i]
    const data = LEVELS[i]!()
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(spot)
    gl.vertexAttribPointer(spot, 3, gl.FLOAT, false, 0, 0)
    return (levels[i] = { vao, n: data.length / 3 })
  }
  // The camera takes a while to come down, so the rest is made on the way, one at a time, and the page never waits for it.
  let timer = 0
  const prepare = (i: number) => {
    timer = window.setTimeout(() => {
      level(i)
      if (LEVELS[i + 1]) prepare(i + 1)
    }, 120)
  }
  prepare(0)
  gl.uniform3f(u.sun, ...sunlight())
  const scene = (v: View, inside: 0 | 1, dpr: number) => {
    gl.uniform1f(u.inside, inside)
    gl.uniform2f(u.middle, v.x, v.y)
    gl.uniform2f(u.eye, v.lon, v.lat)
    gl.uniform1f(u.radius, v.r)
    gl.uniform1f(u.curl, v.curl)
    gl.uniform1f(u.near, ramp(20_000, 50_000, v.r))
    strength(v.r, dpr).forEach((fade, i) => {
      if (fade < 0.01) return
      gl.uniform1f(u.fade, fade)
      gl.uniform1f(u.level, i ? 0 : 1)
      gl.uniform1f(u.width, dpr * Math.min(5.5, Math.max(1.8, v.r * GAPS[i]! * (i > 2 ? 0.6 : 0.42))))
      const { vao, n } = level(i)
      gl.bindVertexArray(vao)
      gl.drawArrays(gl.POINTS, 0, n)
    })
  }

  return {
    slow: !card,
    colour(c: Colours) {
      gl.uniform3f(u.ink, ...rgb(c.dot))
      gl.uniform3f(u.ground, ...rgb(c.land))
      gl.uniform3f(u.here, ...rgb(c.here))
      gl.uniform3f(u.there, ...rgb(c.there))
    },
    draw(v: View, glass?: Glass) {
      const dpr = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight
      if (!w || !h) return
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(u.size, w, h)
      gl.uniform2i(u.paper, Math.ceil(w / 24), Math.ceil(h / 24))
      const size = glass ? glass.size * v.glass : 0
      gl.uniform3f(u.glass, (glass?.x ?? 0) * dpr, (h - (glass?.y ?? 0)) * dpr, size * dpr)
      scene(v, 0, dpr)
      if (glass && size > 1) scene({ ...v, ...glass, curl: 1 }, 1, dpr)
    },
    // Browsers allow only a few of these at once, so it is given back, but only once the canvas has really left the page.
    stop: () => {
      clearTimeout(timer)
      setTimeout(() => canvas.isConnected || gl.getExtension('WEBGL_lose_context')?.loseContext())
    },
  }
}

/** Where a place is on the canvas, and whether it is on the side we see. */
export function project(p: Place, v: View) {
  const lon = (p.lon - v.lon) * DEG, lat = p.lat * DEG, tilt = v.lat * DEG
  const x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon)
  return { x: v.x + v.r * x, y: v.y - v.r * (y * Math.cos(tilt) - z * Math.sin(tilt)), front: y * Math.sin(tilt) + z * Math.cos(tilt) > 0 }
}

/* ---- The moving ---- */

/** From one number to another, with its own start and end within the flight. */
export type Leg = { to: number; start: number; end: number; ease: (t: number) => number }
export type Flight = { time: number; legs: Partial<Record<keyof View, Leg>> }
export const out = (t: number) => 1 - (1 - t) ** 4
export const both = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2)
export const even = (t: number) => t

/** Where the camera is at a moment of a flight. Height changes by a share and not by an amount, so the approach feels steady. */
export function along(from: View, { legs }: Flight, t: number): View {
  const v = { ...from }
  for (const key of Object.keys(legs) as (keyof View)[]) {
    const { to, start, end, ease } = legs[key]!
    const k = ease(Math.min(1, Math.max(0, (t - start) / (end - start))))
    v[key] = key === 'r' ? from.r * (to / from.r) ** k : from[key] + (to - from[key]) * k
  }
  return v
}

/** Flies the camera. A new flight takes over from wherever the last one had got to. */
export function pilot(draw: (v: View) => void, view: View) {
  let now = view, turn = 0, alive = true
  let drop = () => {}
  const go = (tick: (dt: number) => boolean) => {
    const me = ++turn
    drop()
    run((dt) => alive && me === turn && tick(dt))
  }
  const set = (v: View) => {
    now = v
    draw(v)
  }
  return {
    get view() {
      return now
    },
    set(v: Partial<View>) {
      turn++
      drop()
      set({ ...now, ...v })
    },
    fly(f: Flight, quick = false) {
      const from = now
      return new Promise<boolean>((done) => {
        let t = 0, last = 0, late = 0
        if (quick) {
          turn++
          drop()
          set(along(from, f, f.time))
          return done(true)
        }
        go((dt) => {
          t += dt
          const at = performance.now()
          if (last && at - last > 90) late++
          last = at
          // A device that can't keep up gets to see where the flight was going, and not a slide show on the way there.
          if (late > 3) t = f.time
          set(along(from, f, t))
          if (t < f.time) return true
          done(true)
          return false
        })
        // A flight that is overtaken never arrives.
        drop = () => done(false)
      })
    },
    /** Turns slowly until told otherwise, at a speed that can be changed along the way. */
    spin(speed: () => number) {
      go((dt) => {
        set({ ...now, lon: now.lon + speed() * dt })
        return true
      })
    },
    stop() {
      alive = false
    },
  }
}
