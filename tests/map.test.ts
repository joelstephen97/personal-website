import { describe, expect, it } from 'vitest'
import { emirates } from '@/content/emirates'
import { labels } from '@/content/places'
import { ABU_DHABI, DUBAI, lookup, project, strength } from '@/lib/globe'

const SEA = 0, LAND = 1, AD = 2, DXB = 3, ISLAND = 4

describe('the map', () => {
  const both = lookup(emirates.both), city = lookup(emirates.abuDhabi), dubai = lookup(emirates.dubai)
  it('has the pins on dry land, mine on Abu Dhabi island itself', () => {
    expect(city(ABU_DHABI)).toBe(ISLAND)
    expect(dubai(DUBAI)).toBe(DXB)
  })
  it('knows which emirate a town is in', () => {
    const towns: [string, number, number, number][] = [
      ['Al Ain', 55.745, 24.207, AD], ['Madinat Zayed', 53.653, 23.652, AD], ['Liwa', 53.77, 23.13, AD], ['Ruwais', 52.73, 24.09, AD],
      ['Jebel Ali', 55.11, 24.98, DXB], ['Hatta', 56.12, 24.8, DXB], ['Sharjah', 55.46, 25.33, LAND], ['Doha', 51.45, 25.28, LAND], ['Muscat', 58.4, 23.58, LAND], ['the open Gulf', 53.5, 25.4, SEA],
    ]
    for (const [name, lon, lat, kind] of towns) expect(both({ lon, lat }), name).toBe(kind)
  })
  it('keeps the islands next door apart from mine', () => {
    for (const l of labels.filter((x) => x.of === 'ad')) expect([SEA, AD], l.name).toContain(city(l))
    for (const [lon, lat] of [[54.4087, 24.4925], [54.603, 24.4864], [54.4353, 24.5457]] as const) expect(city({ lon, lat })).toBe(AD)
  })
  it('has an island of the right size, about 90 square kilometres', () => {
    const g = emirates.abuDhabi
    let n = 0
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) if (city({ lon: g.lon + (c + 0.5) * g.wide, lat: g.lat + (r + 0.5) * g.step }) === ISLAND) n++
    const area = n * (111.2 * g.step) ** 2
    expect(area).toBeGreaterThan(80)
    expect(area).toBeLessThan(100)
  })
  it('never fades out between two levels of detail', () => {
    for (const dpr of [1, 1.5, 2]) for (let r = 300; r < 200_000; r *= 1.02) expect(Math.max(...strength(r, dpr)), `at ${r}, ${dpr}`).toBeGreaterThan(0.6)
  })
  it('draws north up and east to the right, at true proportions', () => {
    const v = { ...ABU_DHABI, r: 100_000, x: 0, y: 0, curl: 1, glass: 0 }, d = project(DUBAI, v)
    expect(d.x).toBeGreaterThan(0)
    expect(d.y).toBeLessThan(0)
    // About 126 km apart, of the 6,371 km to the middle of the earth.
    expect((Math.hypot(d.x, d.y) / 100_000) * 6371).toBeCloseTo(126.6, -1)
  })
})
