/** Remembers which square of a large grid each step is in, so finding what's on screen never means looking at all of them. */
const CELL = 512, OFF = 1 << 14

export class Grid {
  #cells = new Map<number, number[]>()
  #of: Int32Array
  constructor(room: number) {
    this.#of = new Int32Array(room).fill(-1)
  }
  #key = (x: number, y: number) => (Math.floor(x / CELL) + OFF) * (OFF * 2) + Math.floor(y / CELL) + OFF

  put(i: number, x: number, y: number) {
    const key = this.#key(x, y), was = this.#of[i]!
    if (was === key) return
    this.drop(i)
    this.#of[i] = key
    const cell = this.#cells.get(key)
    if (cell) cell.push(i)
    else this.#cells.set(key, [i])
  }
  drop(i: number) {
    const was = this.#of[i]!
    if (was < 0) return
    const cell = this.#cells.get(was)!
    cell[cell.indexOf(i)] = cell.at(-1)!
    cell.pop()
    if (!cell.length) this.#cells.delete(was)
    this.#of[i] = -1
  }
  /** Writes every step in the squares that touch this area to `out`, and says how many. */
  find(x0: number, y0: number, x1: number, y1: number, out: Uint32Array) {
    let n = 0
    const take = (cell: number[]) => { for (const i of cell) out[n++] = i }
    const a = Math.floor(x0 / CELL), b = Math.floor(x1 / CELL), c = Math.floor(y0 / CELL), d = Math.floor(y1 / CELL)
    if ((b - a + 1) * (d - c + 1) > this.#cells.size) {
      for (const [key, cell] of this.#cells) {
        const cx = Math.floor(key / (OFF * 2)) - OFF, cy = (key % (OFF * 2)) - OFF
        if (cx >= a && cx <= b && cy >= c && cy <= d) take(cell)
      }
    } else for (let cx = a; cx <= b; cx++) for (let cy = c; cy <= d; cy++) {
      const cell = this.#cells.get((cx + OFF) * (OFF * 2) + cy + OFF)
      if (cell) take(cell)
    }
    return n
  }
}
