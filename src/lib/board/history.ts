/** What can be taken back. Each entry knows how to go both ways. */
export type Change = { undo(): void; redo(): void }

export class History {
  #done: Change[] = []
  #undone: Change[] = []
  constructor(private most = 200) {}
  add(c: Change) {
    this.#done.push(c)
    if (this.#done.length > this.most) this.#done.shift()
    this.#undone = []
  }
  undo() {
    const c = this.#done.pop()
    if (!c) return false
    c.undo()
    this.#undone.push(c)
    return true
  }
  redo() {
    const c = this.#undone.pop()
    if (!c) return false
    c.redo()
    this.#done.push(c)
    return true
  }
  clear() {
    this.#done = []
    this.#undone = []
  }
  get can() {
    return { undo: this.#done.length > 0, redo: this.#undone.length > 0 }
  }
}
