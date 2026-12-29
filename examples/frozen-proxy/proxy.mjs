// A connection that looks open and delivers nothing, on demand.
// Point the browser at port 9000, and press Enter to freeze or thaw everything in between.
import net from 'node:net'

const [port = 9000, target = 8080] = process.argv.slice(2).map(Number)
const pairs = new Set()
let frozen = false

net.createServer((browser) => {
  const server = net.connect(target)
  const pair = [browser, server]
  pairs.add(pair)
  browser.pipe(server).pipe(browser)
  for (const end of pair) end.on('error', () => {}).on('close', () => { pair.forEach((s) => s.destroy()); pairs.delete(pair) })
  if (frozen) freeze(pair)
}).listen(port, '127.0.0.1')

// Nothing is closed, so neither side is told. Bytes just stop arriving.
const freeze = ([a, b]) => { a.unpipe(b).pause(); b.unpipe(a).pause() }
const thaw = ([a, b]) => { a.pipe(b).pipe(a) }

process.stdin.on('data', () => {
  frozen = !frozen
  pairs.forEach(frozen ? freeze : thaw)
  console.log(frozen ? 'frozen' : 'flowing')
})
console.log(`${port} to ${target}, flowing`)
