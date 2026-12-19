import { land, type Land } from '@/content/land'
import { run } from './canvas/loop'

/**
 * The dotted paper of this site, rolled up into the earth.
 * Plain WebGL: every dot is one point, and the graphics card does all of the moving. Nothing is drawn while nothing moves.
 */
const DEG = Math.PI / 180
export const ABU_DHABI = { lon: 54.377, lat: 24.453 }
export const DUBAI = { lon: 55.271, lat: 25.205 }
type Place = { lon: number; lat: number }

/** What the camera sees. `r` is the radius of the earth in pixels, `x` and `y` its middle on the canvas, and `curl` goes from flat paper (0) to a ball (1). */
export type View = { lon: number; lat: number; r: number; x: number; y: number; curl: number }
export type Colours = { dot: string; land: string; here: string }

/* ---- The dots ---- */

const open = (g: Land) => {
  const bits = Uint8Array.from(atob(g.bits), (c) => c.charCodeAt(0))
  return (lon: number, lat: number) => {
    const c = Math.floor((lon - g.lon) / g.step), r = Math.floor((lat - g.lat) / g.step)
    if (c < 0 || r < 0 || c >= g.cols || r >= g.rows) return false
    const i = r * g.cols + c
    return Boolean((bits[i >> 3]! >> (i & 7)) & 1)
  }
}
/** Each dot is a longitude, a latitude, and 0 for sea, 1 for land or 2 for the country I live in. */
function dots() {
  const onLand = open(land.world), onRegion = open(land.region), onGulf = open(land.gulf), home = open(land.uae)
  const kind = (is: boolean, lon: number, lat: number) => (home(lon, lat) ? 2 : is ? 1 : 0)
  // Spread like the seeds of a sunflower, so the poles are no more crowded than the equator.
  const world: number[] = [], N = 26_000, turn = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < N; i++) {
    const lat = Math.asin(1 - (2 * (i + 0.5)) / N) / DEG, lon = (((i * turn) / DEG + 180) % 360) - 180
    const is = onLand(lon, lat)
    if (is || i % 3 === 0) world.push(lon, lat, kind(is, lon, lat))
  }
  // Nearer the ground the dots stand in rows, like the paper they came from.
  const grid = (g: Land, on: (lon: number, lat: number) => boolean) => {
    const out: number[] = []
    for (let r = 0; r < g.rows; r++) {
      const lat = g.lat + (r + 0.5) * g.step, step = g.step / Math.cos(lat * DEG), first = Math.ceil((g.lon - ABU_DHABI.lon) / step)
      for (let lon = ABU_DHABI.lon + first * step; lon < g.lon + g.cols * g.step; lon += step) out.push(lon, lat, kind(on(lon, lat), lon, lat))
    }
    return out
  }
  return [world, grid(land.region, onRegion), grid(land.gulf, onGulf)].map((l) => new Float32Array(l))
}
/** Pixels between neighbouring dots, per pixel of radius, in each level. */
const GAPS = [Math.sqrt((4 * Math.PI) / 26_000), land.region.step * DEG, land.gulf.step * DEG]
const ramp = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** One level fades into the next. This is the level of detail I use on large canvases, on a planet. */
const strength = (r: number) => [1 - ramp(900, 2400, r), ramp(700, 1700, r) * (1 - ramp(4200, 8200, r)), ramp(3000, 6500, r)]

/* ---- The drawing ---- */

const VERTEX = `#version 300 es
precision highp float;
in vec3 spot;
uniform vec2 size, middle;
uniform float radius, curl, width, level;
uniform vec2 eye;
uniform vec3 sun;
uniform ivec2 paper;
uniform vec3 ink, ground, here;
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
  float strong = spot.z > .5 ? 1. : .3;
  vec3 c = spot.z > 1.5 ? here : spot.z > .5 ? ground : ink;
  float a = strong * lit * mix(.1, 1., front);
  colour = vec4(mix(ink, c, t), mix(first * .75, a, t));
  gl_PointSize = width * mix(1., spot.z > .5 ? 1. : .72, t);
}`

const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 colour;
uniform float fade;
out vec4 result;
void main() {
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
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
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
  const u = { size: at('size'), middle: at('middle'), radius: at('radius'), curl: at('curl'), width: at('width'), level: at('level'), eye: at('eye'), sun: at('sun'), paper: at('paper'), ink: at('ink'), ground: at('ground'), here: at('here'), fade: at('fade') }
  const spot = gl.getAttribLocation(program, 'spot')
  const levels = dots().map((data) => {
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(spot)
    gl.vertexAttribPointer(spot, 3, gl.FLOAT, false, 0, 0)
    return { vao, n: data.length / 3 }
  })
  gl.uniform3f(u.sun, ...sunlight())

  return {
    colour(c: Colours) {
      gl.uniform3f(u.ink, ...rgb(c.dot))
      gl.uniform3f(u.ground, ...rgb(c.land))
      gl.uniform3f(u.here, ...rgb(c.here))
    },
    draw(v: View) {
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
      gl.uniform2f(u.middle, v.x, v.y)
      gl.uniform2f(u.eye, v.lon, v.lat)
      gl.uniform1f(u.radius, v.r)
      gl.uniform1f(u.curl, v.curl)
      gl.uniform2i(u.paper, Math.ceil(w / 24), Math.ceil(h / 24))
      strength(v.r).forEach((fade, i) => {
        if (fade < 0.01) return
        gl.uniform1f(u.fade, fade)
        gl.uniform1f(u.level, i ? 0 : 1)
        gl.uniform1f(u.width, dpr * Math.min(5.5, Math.max(1.8, v.r * GAPS[i]! * 0.42)))
        gl.bindVertexArray(levels[i]!.vao)
        gl.drawArrays(gl.POINTS, 0, levels[i]!.n)
      })
    },
    // Browsers allow only a few of these at once, so it is given back, but only once the canvas has really left the page.
    stop: () => void setTimeout(() => canvas.isConnected || gl.getExtension('WEBGL_lose_context')?.loseContext()),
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
        let t = 0
        if (quick) {
          turn++
          drop()
          set(along(from, f, f.time))
          return done(true)
        }
        go((dt) => {
          t += dt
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
