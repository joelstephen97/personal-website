/**
 * Turns the coastlines of Natural Earth (public domain) into small bitmaps for the globe: one bit per place, land or sea.
 * Three levels of detail, so the globe can get more exact as it gets closer. Run with `pnpm land`.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'

const load = (file) => JSON.parse(readFileSync(new URL(`../node_modules/world-atlas/${file}.json`, import.meta.url), 'utf8'))
const ringsOf = (geo) => (geo.type === 'FeatureCollection' ? geo.features : [geo]).flatMap(({ geometry: g }) => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat()))
const land = (size) => {
  const t = load(`land-${size}`)
  return ringsOf(feature(t, t.objects.land))
}
const uae = () => {
  const t = load('countries-10m')
  return ringsOf(feature(t, t.objects.countries.geometries.find((g) => g.properties.name === 'United Arab Emirates')))
}

/** Fills the shapes one line at a time: every second crossing with a coast is the way out. */
function fill(rings, { lon, lat, cols, rows, step }) {
  const bits = new Uint8Array(Math.ceil((cols * rows) / 8))
  let count = 0
  for (let r = 0; r < rows; r++) {
    const y = lat + (r + 0.5) * step, cuts = []
    for (const ring of rings) for (let i = 1; i < ring.length; i++) {
      const [x0, y0] = ring[i - 1], [x1, y1] = ring[i]
      if (y0 > y !== y1 > y) cuts.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0))
    }
    cuts.sort((a, b) => a - b)
    for (let c = 0; c < cols; c++) {
      const x = lon + (c + 0.5) * step
      if (cuts.findLastIndex((v) => v <= x) % 2 !== 0) continue
      const i = r * cols + c
      bits[i >> 3] |= 1 << (i & 7)
      count++
    }
  }
  console.log(`${cols} x ${rows}: ${count} on land, ${bits.length} bytes`)
  return Buffer.from(bits).toString('base64')
}

const world = { lon: -180, lat: -60, cols: 360, rows: 144, step: 1 }
const region = { lon: 25, lat: 5, cols: 165, rows: 120, step: 1 / 3 }
const gulf = { lon: 46, lat: 19, cols: 216, rows: 138, step: 1 / 12 }
const entry = (name, grid, rings) => `  ${name}: { lon: ${grid.lon}, lat: ${grid.lat}, cols: ${grid.cols}, rows: ${grid.rows}, step: ${grid.step === 1 ? 1 : `1 / ${Math.round(1 / grid.step)}`}, bits: '${fill(rings, grid)}' },`

writeFileSync(new URL('../src/content/land.ts', import.meta.url), `/** Made by scripts/build-land.mjs from Natural Earth (public domain). One bit per place: 1 is land. Rows run from south to north. */
export type Land = { lon: number; lat: number; cols: number; rows: number; step: number; bits: string }
export const land = {
${entry('world', world, land('50m'))}
${entry('region', region, land('50m'))}
${entry('gulf', gulf, land('10m'))}
${entry('uae', gulf, uae())}
} satisfies Record<string, Land>
`)
