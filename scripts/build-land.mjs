/**
 * Turns real coastlines and borders into the dots of the map. Run with `pnpm land`.
 * From afar the shapes are Natural Earth's (public domain). Near the Emirates they are OpenStreetMap's, which are exact down to the channels between islands.
 * The OpenStreetMap part is © OpenStreetMap contributors, under the Open Database Licence. Downloads are kept in scripts/.cache.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'

/* ---- Shapes ---- */
const at = (path) => new URL(path, import.meta.url)
const load = (file) => JSON.parse(readFileSync(at(`../node_modules/world-atlas/${file}.json`), 'utf8'))
const ringsOf = (geo) => (geo.type === 'FeatureCollection' ? geo.features : [geo]).flatMap(({ geometry: g }) => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat()))
const natural = (size) => {
  const t = load(`land-${size}`)
  return ringsOf(feature(t, t.objects.land))
}
async function osm(name, query) {
  const file = at(`.cache/${name}.json`)
  if (!existsSync(file)) {
    mkdirSync(at('.cache/'), { recursive: true })
    const r = await fetch('https://overpass.private.coffee/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: `[out:json][timeout:180];${query}out geom;` }) })
    if (!r.ok) throw new Error(`Overpass said ${r.status} for ${name}`)
    writeFileSync(file, await r.text())
  }
  return JSON.parse(readFileSync(file, 'utf8')).elements
}
const line = (way) => way.geometry.map((p) => [p.lon, p.lat])
const cutsOf = (lines) => lines.flatMap((l) => l.slice(1).map((p, i) => [...l[i], ...p]))

const BOX = { w: 51.3, s: 22.4, e: 56.7, n: 26.6 }
const coast = cutsOf((await osm('coast', `way[natural=coastline](${BOX.s},${BOX.w},${BOX.n},${BOX.e});`)).map(line))
const border = async (name, id) => cutsOf((await osm(name, `rel(${id});`))[0].members.filter((m) => m.type === 'way' && m.role === 'outer').map(line))
const abuDhabi = await border('abudhabi', 3766481), dubai = await border('dubai', 3766483)
const far = cutsOf(natural('50m')), near = cutsOf(natural('10m'))

/* ---- One line of places at a time ---- */
/** The lines, sorted into bands of a tenth of a degree, so a row looks only at the few that can cross it. */
const bands = new Map()
const close = (cuts, y) => {
  if (!bands.has(cuts)) {
    const all = new Map()
    for (const c of cuts) for (let i = Math.floor(Math.min(c[1], c[3]) * 10); i <= Math.floor(Math.max(c[1], c[3]) * 10); i++) {
      if (!all.has(i)) all.set(i, [])
      all.get(i).push(c)
    }
    bands.set(cuts, all)
  }
  return bands.get(cuts).get(Math.floor(y * 10)) ?? []
}
/** Where a row crosses a set of lines, from west to east, and whether the line runs north there. */
const cross = (cuts, y) => {
  const out = []
  for (const [x0, y0, x1, y1] of close(cuts, y)) if (y0 > y !== y1 > y) out.push([x0 + ((y - y0) / (y1 - y0)) * (x1 - x0), y1 > y0])
  return out.sort((a, b) => a[0] - b[0])
}
/** Inside a closed border after an odd number of crossings. */
const within = (cuts, y) => {
  const xs = cross(cuts, y).map((c) => c[0])
  return (x) => xs.findLastIndex((v) => v <= x) % 2 === 0
}
/** OpenStreetMap draws every coast with the land on its left. So the crossing to the west says which side this is. */
const ashore = (y, rough) => {
  const cuts = y > BOX.s && y < BOX.n ? cross(coast, y) : [], other = within(rough, y)
  return (x) => {
    if (!cuts.length || x < BOX.w || x > BOX.e) return other(x)
    const i = cuts.findLastIndex((c) => c[0] <= x)
    return i < 0 ? cuts[0][1] : !cuts[i][1]
  }
}

/* ---- Grids ---- */
export const SEA = 0, LAND = 1, ABU_DHABI = 2, DUBAI = 3, ISLAND = 4
/** Square cells, measured at the latitude `mid`, so the dots stand as far apart sideways as they do upwards. `fine` looks at 16 points in each cell. */
function grid({ w, s, e, n, step, mid, rough, fine }) {
  const wide = step / Math.cos((mid * Math.PI) / 180), cols = Math.round((e - w) / wide), rows = Math.round((n - s) / step), q = fine ? 4 : 1
  const cells = new Uint8Array(cols * rows)
  for (let r = 0; r < rows; r++) {
    const land = new Uint8Array(cols), y0 = s + r * step
    for (let i = 0; i < q; i++) {
      const on = ashore(y0 + ((i + 0.5) / q) * step, rough)
      for (let c = 0; c < cols; c++) for (let j = 0; j < q; j++) land[c] += on(w + (c + (j + 0.5) / q) * wide) ? 1 : 0
    }
    const y = y0 + step / 2, ad = within(abuDhabi, y), dxb = within(dubai, y)
    for (let c = 0; c < cols; c++) {
      const x = w + (c + 0.5) * wide
      if (land[c] >= (q * q) / 2) cells[r * cols + c] = dxb(x) ? DUBAI : ad(x) ? ABU_DHABI : LAND
    }
  }
  return { lon: w, lat: s, cols, rows, wide, step, cells }
}
/** Abu Dhabi island is all the land that can be walked to from its middle without crossing water. */
function island(g, lon, lat) {
  const start = Math.floor((lat - g.lat) / g.step) * g.cols + Math.floor((lon - g.lon) / g.wide)
  if (g.cells[start] !== ABU_DHABI) throw new Error('The middle of the island is not on land')
  const todo = [start]
  let n = 0
  while (todo.length) {
    const i = todo.pop()
    if (g.cells[i] !== ABU_DHABI) continue
    g.cells[i] = ISLAND
    n++
    const c = i % g.cols
    if (c) todo.push(i - 1)
    if (c < g.cols - 1) todo.push(i + 1)
    todo.push(i - g.cols, i + g.cols)
  }
  return n
}
/** Which places lie on the island, worked out once on a much finer grid and read by all the others. */
const exact = grid({ w: 54.25, s: 24.35, e: 54.6, n: 24.6, step: 1 / 1200, mid: 24.45, rough: near })
const walked = island(exact, 54.3941, 24.4688)
console.log(`Abu Dhabi island: ${(walked * (111.2 / 1200) ** 2).toFixed(1)} km²`)
const mark = (g) => {
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
    const i = r * g.cols + c
    const x = Math.floor((g.lon + (c + 0.5) * g.wide - exact.lon) / exact.wide), y = Math.floor((g.lat + (r + 0.5) * g.step - exact.lat) / exact.step)
    if (g.cells[i] === ABU_DHABI && x >= 0 && y >= 0 && x < exact.cols && y < exact.rows && exact.cells[y * exact.cols + x] === ISLAND) g.cells[i] = ISLAND
  }
  return g
}

/* ---- Files ---- */
/** Runs of the same kind: a byte with the kind in its low 3 bits and the length in the rest, or 31 there and the length in the next two bytes. */
function pack(cells) {
  const out = []
  for (let i = 0; i < cells.length;) {
    let n = 1
    while (cells[i + n] === cells[i] && n < 65_535) n++
    if (n < 31) out.push(cells[i] | (n << 3))
    else out.push(cells[i] | (31 << 3), n & 255, n >> 8)
    i += n
  }
  return Buffer.from(out).toString('base64')
}
const row = (name, g) => {
  const text = pack(g.cells), has = [0, 1, 2, 3, 4].map((k) => g.cells.filter((v) => v === k).length)
  console.log(`${name}: ${g.cols} x ${g.rows}, kinds ${has.join(' ')}, ${text.length} characters`)
  return `  ${name}: { lon: ${g.lon}, lat: ${g.lat}, cols: ${g.cols}, rows: ${g.rows}, wide: ${+g.wide.toFixed(9)}, step: ${+g.step.toFixed(9)}, runs: '${text}' },`
}
const head = (from) => `/**\n * Made by scripts/build-land.mjs from ${from}.\n * Runs of places from west to east and south to north. 0 is sea, 1 land, 2 the emirate of Abu Dhabi, 3 the emirate of Dubai and 4 Abu Dhabi island.\n */\n`
const save = (file, text) => writeFileSync(at(`../src/content/${file}.ts`), text)

save('land', `${head('Natural Earth (public domain), and OpenStreetMap near the Emirates (© OpenStreetMap contributors, ODbL)')}export type Land = { lon: number; lat: number; cols: number; rows: number; wide: number; step: number; runs: string }
export const land = {
${row('world', grid({ w: -180, s: -60, e: 180, n: 84, step: 1, mid: 0, rough: far }))}
${row('region', grid({ w: 25, s: 5, e: 80, n: 45, step: 1 / 3, mid: 24.45, rough: far }))}
${row('gulf', grid({ w: 46, s: 19, e: 64, n: 30.5, step: 1 / 12, mid: 24.45, rough: near, fine: true }))}
} satisfies Record<string, Land>
`)
save('emirates', `import type { Land } from './land'\n\n${head('OpenStreetMap (© OpenStreetMap contributors, ODbL)')}export const emirates = {
${row('both', mark(grid({ w: 48.5, s: 21.5, e: 60.5, n: 27.5, step: 1 / 24, mid: 24.45, rough: near, fine: true })))}
${row('shore', mark(grid({ w: 53.2, s: 23.7, e: 56.2, n: 26, step: 1 / 96, mid: 24.45, rough: near, fine: true })))}
${row('abuDhabi', mark(grid({ w: 53.8, s: 24, e: 55.1, n: 24.95, step: 1 / 360, mid: 24.45, rough: near, fine: true })))}
${row('dubai', grid({ w: 54.75, s: 24.75, e: 55.75, n: 25.6, step: 1 / 360, mid: 25.16, rough: near, fine: true }))}
} satisfies Record<string, Land>
`)
