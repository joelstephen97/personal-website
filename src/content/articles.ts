import type { Page } from './pages'
import { site } from './site'

const code = `${site.github}/personal-website/tree/main/examples`

/** Articles about problems I met at work. Numbers always come with how they were measured, and nothing here describes a customer. */
export const essays: Omit<Page, 'name' | 'hue'>[] = [
  {
    path: '/writing/nextjs-multi-zones', kind: 'article', updated: '2027-01-01', published: '2027-01-01',
    title: 'Next.js Multi-Zones: what the split costs | Joel Stephen',
    description: 'What I learned from leading the multi-zone setup of Opus: page loads between zones, prefixes, images, Server Actions and login, with measured numbers and code.',
    heading: 'Next.js Multi-Zones: what the split really costs',
    share: ['Next.js', 'Multi-Zones: what', 'the split costs'],
    lead: 'I led the multi-zone setup for the third version of Opus. We wanted smaller builds, and parts of the product that could be released on their own. The routing took a few lines. Everything around it took the time.',
    root: { title: 'Multi-Zones', by: 'Next.js, React', text: 'Several Next.js apps behind one address.', icon: 'layers' },
    cards: [
      { title: 'A page load', by: '20 ms inside, 377 ms across', text: 'Leaving a zone starts a new page.', icon: 'gauge', to: 'crossing-a-zone-is-a-page-load' },
      { title: 'Load it early', by: '27 ms across', text: 'The browser can open the next zone on hover.', icon: 'rocket', to: 'load-the-next-zone-before-the-click' },
      { title: 'Prefixes', by: 'Scripts, images, actions', text: 'What the asset prefix covers, and what it leaves out.', icon: 'plug', to: 'what-the-prefix-does-not-cover' },
      { title: 'One address', by: 'Login and state', text: 'Cookies travel. Memory does not.', icon: 'lock', to: 'login-carries-over-memory-does-not' },
    ],
    blocks: [
      { title: 'The routing is the short part', text: ['A zone is a normal Next.js app that owns some of the paths on your domain. One zone is the default. It answers everything nobody else owns, and passes the rest on with rewrites.', `I can't show the code of Opus, so I built [a small app with two zones](${code}/multi-zones) for this article. It runs Next.js 16.5.3, and every number below comes from it.`], code: `rewrites: async () => [
  { source: '/docs', destination: \`\${docs}/docs\` },
  { source: '/docs/:path+', destination: \`\${docs}/docs/:path+\` },
  { source: '/docs-static/:path+', destination: \`\${docs}/docs-static/:path+\` },
],`, file: 'examples/multi-zones/web/next.config.ts', after: ['The docs zone needs one line of its own, `assetPrefix: \'/docs-static\'`. Leave it out and the failure is a quiet one. The page arrives and has all its text, but it asks the default zone for its scripts and gets a 404 for each of them. No button on it works.'], flow: { name: 'What happens to a request for /docs/start', steps: [
        { title: 'The browser asks for /docs/start', text: 'It knows one address and nothing about zones.' },
        { title: 'The default zone looks at the path', text: 'It does not own it, and a rewrite matches.' },
        { title: 'The docs zone builds the page', text: 'It is a separate app, with its own release.' },
        { title: 'The page asks for /docs-static/…', text: 'The prefix brings its scripts to the same zone, through the same domain.' },
      ] } },
      { title: 'Crossing a zone is a page load', text: ['Inside a zone, Next.js swaps the content and keeps the page. Between zones the browser throws the page away and starts again, with a second copy of React. In my small app, with almost nothing on the page, that came to 156 kB.'], table: { name: 'Time from a click to the new heading', head: ['From click to heading', 'Time', 'Sent'], rows: [['Same zone', '20 ms', '0 kB'], ['Other zone, first visit', '377 ms', '156 kB'], ['Other zone, files in the cache', '190 ms', '3 kB'], ['Other zone, pointer on the link for 0.3 s', '266 ms', '156 kB'], ['Other zone, pointer on the link for 1 s', '27 ms', '156 kB']], note: 'The middle of 15 runs each. Production builds on one PC, Chrome 158, through a proxy that adds 150 ms to every request and shares 1.6 Mbit/s. A real page weighs more, so expect more.' }, after: ['So the first question about any split is which pages people move between all day. Those belong in one zone. A border is cheap where people cross it once, like the one between a settings area and the rest.'] },
      { title: 'Load the next zone before the click', text: ['The last two rows of that table use the [Speculation Rules API](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API). The page tells the browser which links may be opened in the background, and Chrome does it when the pointer rests on one.'], code: `const rules = {
  prerender: [{ where: { href_matches: '/docs*' }, eagerness: 'moderate' }],
}
return <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify(rules) }} />`, file: 'examples/multi-zones/web/app/rules.tsx', after: ['A browser that does not know the rule ignores it and loads the page as usual, so there is nothing to fall back to.', 'There are costs. A page opened this way runs its scripts before anyone has seen it, so check that your analytics wait. A visitor who never clicks has still downloaded it. And a strict Content Security Policy has to allow the rule.', 'One line of CSS, `@view-transition { navigation: auto; }`, in both zones makes the browser cross-fade between the pages.'] },
      { title: 'Link works across zones, and that is the trap', text: ['The [Next.js guide](https://nextjs.org/docs/app/guides/multi-zones) says to use a plain `a` between zones. I tried `Link` anyway, to see what breaks. Nothing did. The right page opened.', 'The network panel told the rest. `Link` had fetched data for the pages of the other zone in advance, asked for it again on the click, and then did a full page load. You pay for the soft navigation and still get the hard one, and no error tells you.', 'I would not leave that to memory. In the example, one shared menu knows which zone owns each path and picks the right element.'], code: `l.zone === zone
  ? <Link key={l.to} href={l.to}>{l.name}</Link>
  : <a key={l.to} href={l.to}>{l.name}</a>`, file: 'examples/multi-zones/shared/nav.tsx' },
      { title: 'What the prefix does not cover', text: ['`assetPrefix` covers scripts and styles. Files in `public` keep their own address, so I put them in a folder with the name of the prefix.', "Images surprised me more. `next/image` in the docs zone asks for `/_next/image`, without the prefix, so the default zone answers. It works, because that zone can fetch the original through its own rewrites. But it follows the default zone's settings. I allowed a quality of 90 in the docs zone only. Asked directly, the docs zone sent the image. Through the domain, the same request was refused with a 400.", 'Server Actions are the other one. The guide says you must list your public address under `allowedOrigins`. Behind Next.js rewrites my action worked without it. Behind a plain proxy that does not pass on the original host, it was refused until I added it. Add it from the start, or the day you change the proxy is the day the forms stop.'], table: { words: true, name: 'What the asset prefix covers', head: ['In the second zone', 'Covered', 'What to do'], rows: [['Scripts and styles', 'Yes', 'Nothing more'], ['Files in `public`', 'No', 'Put them in a folder named like the prefix'], ['`next/image`', 'No', 'Allow the same sizes and qualities in the default zone'], ['Server Actions', 'No', 'List the public address in `allowedOrigins`']], note: 'Tried with Next.js 16.5.3 in the example app.' } },
      { title: 'Login carries over, memory does not', text: ['To the browser, all zones are one site. A cookie set in one is there in the next, and so is `localStorage`, so a login cookie needs nothing special.', 'What lives in memory is gone at the border: the open panel, the filter, the unsaved text. Anything that has to survive goes in the address, in storage or on the server.', 'It also means a zone is no security border. A script that runs in one can read what the others have stored.'] },
      { title: 'Released apart, seen together', text: ['Separate releases were the point, and they are also what goes wrong. The menu is in every zone. Change it, and until the last zone is out, people see two menus. Shared parts need to stay compatible with the version before them.', "Open tabs are older still. At Opus a tab that stayed open through a release looked fine, and every save in it failed without a message, because the new server did not know the old build's actions. I gave each build an identity, so an old tab notices and asks for a reload."] },
      { title: 'When I would do it again', text: ['I would split when a part of the product has its own release rhythm and people rarely cross into it. Both have to be true.', 'If slow builds are the only problem, I would try cached builds in one repository first. That is easier to undo than a border in the middle of your product.', `The example has two zones, and a script that repeats the measurements. It is all [on GitHub](${code}/multi-zones). What I built inside those zones is under [my work](/work).`] },
    ],
    questions: [
      { q: 'What are Next.js Multi-Zones?', a: 'A way to serve several separate Next.js apps from one domain. Each app, called a zone, owns a set of paths, and one of them passes requests on to the others with rewrites.' },
      { q: 'Can I use Link between zones?', a: 'It ends up on the right page, but it fetches data it cannot use and then loads the whole page anyway. Use a plain a element between zones.' },
      { q: 'Do zones share cookies?', a: 'Yes. They are on the same domain, so cookies and localStorage are shared. State in memory is lost when someone crosses from one zone to another.' },
    ],
    teaser: 'I led the multi-zone setup for the third version of Opus. What crossing a zone costs, what the asset prefix leaves out, and how to make the border hard to notice.',
  },
  {
    path: '/writing/one-rename', kind: 'article', updated: '2027-01-01', published: '2027-01-01',
    title: 'React Flow performance at 2,000 nodes | Joel Stephen',
    description: 'One person renamed a step and 2,000 cards rendered again. How I took that from 12.1 to 0.6 seconds in React Flow, and the two changes I got wrong on the way.',
    heading: 'React Flow performance: one rename, 2,000 renders',
    share: ['One rename,', '2,000 renders'],
    lead: 'On a shared canvas at Opus, every step is a full React card. On a test map with 2,000 steps, one rename by another person kept the browser busy for twelve seconds. Afterwards it was 0.6. This is what changed, including two things I had to repair.',
    root: { title: 'One rename', by: 'React, React Flow', text: 'From 2,000 rendered cards to one.', icon: 'gauge' },
    cards: [
      { title: 'The same objects', by: '12.1 s to 0.6 s', text: 'Give React nothing new to look at.', icon: 'layers', to: 'give-react-nothing-new-to-look-at' },
      { title: 'The slower round', by: 'Pan and zoom', text: 'My first fix made something else worse.', icon: 'zoom', to: 'the-fix-that-made-panning-slower' },
      { title: 'Only what is in view', by: 'And a lost edit', text: 'A card that leaves must save first.', icon: 'eye', to: 'only-what-is-in-view-and-the-edit-it-lost' },
      { title: 'The one I removed', by: 'Fast, and no use', text: 'Speed that people cannot work with is not speed.', icon: 'quiet', to: 'the-speed-up-i-took-out' },
    ],
    blocks: [
      { title: 'Measure the thing people feel', text: ["Dragging your own card is easy to test, because you notice when it is slow. The expensive case was quieter: somebody else changes one word, and your screen stops for a moment.", 'So I measured that: open a made-up map, let a second person rename one step, and add up how long the main thread is busy. I slowed the processor four times, to stand in for a slower machine.'] },
      { title: 'Give React nothing new to look at', text: ['The rename arrived as a new copy of the whole map. Every card got a new object with the same content, and to React a new object is a change. So it rendered all 2,000 cards, and every line between them.', 'The fix is to build the next state out of the old one, and only replace what is different. This is the idea in a few lines, not the code from Opus:'], code: `function rename(steps: Step[], id: string, name: string) {
  // Every other step stays the same object, so its card has nothing to do.
  return steps.map((s) => (s.id === id ? { ...s, name } : s))
}

const Card = memo(function Card({ data }: NodeProps<StepNode>) {
  return <article>{data.name}</article>
})`, after: ['That alone is not enough. A callback written inline is a new function on every render, and it undoes the work of `memo`. The canvas library has to get the same functions each time as well. The [React Flow guide on performance](https://reactflow.dev/learn/advanced-use/performance) lists what to keep stable.'], table: { name: 'Main-thread time before and after', head: ['Main thread busy', 'Before', 'After'], rows: [['Someone renames a step, 179 steps', '610 ms', '75 ms'], ['Someone renames a step, 2,000 steps', '12,106 ms', '611 ms'], ['Click to select a step, 179 steps', '817 ms', '151 ms'], ['Drag a step for 10 frames, 179 steps', '15,329 ms', '1,869 ms'], ['Cards rendered in that drag', '6,624', '39']], note: 'Production builds, made-up maps, headless Chromium on one laptop with the processor slowed four times. A test, not customer data.' } },
      { title: 'The fix that made panning slower', text: ['In the same round, moving the map got worse: five steps of panning went from 126 to 217 milliseconds. The cards had parts that were hidden but still cost the browser paint time on every move.', 'The next round removed that, and paint work for a pan fell from about 96 to 28 milliseconds. It also made one other case slower, painting a rename by somebody else at 2,000 steps. I wrote both numbers down, so the trade was a decision.'] },
      { title: 'Only what is in view, and the edit it lost', text: ['The canvas now keeps only the cards near the screen in the page. That was one part of a round of work on opening large maps, which took a development build with 5,000 steps from 123 to 12.7 seconds.', 'It also caused a bug. If a card left the screen while somebody was editing it, the edit was lost with it. A card now saves before it leaves. When you remove things from the page to make it fast, ask what they were still holding.'] },
      { title: 'The speed-up I took out', text: ['Then I drew far-away steps as plain blocks. It was faster, and people could not use the steps that were drawn that way. I removed it. Cards take a simpler look when you zoom out, and stay real cards.'] },
      { title: 'Where I would start', text: ['Open the React profiler, change one thing, and count what rendered. If the answer is not one, compare the objects before and after. Mine were new every time.', 'React Flow can also leave out the cards that are off the screen, with [`onlyRenderVisibleElements`](https://reactflow.dev/api-reference/react-flow). Do that second. It makes the map cheaper to open, but the cards in view still render for nothing until their objects stay the same.', '[How Process Discovery works](/work/process-discovery) has more about the canvas. When cards themselves are too much, [draw the steps on one canvas element](/writing/draw-10000-steps). And if it is dragging that stutters, [keep React out of the motion](/writing/fast-react-canvas).'] },
    ],
    questions: [
      { q: 'Why does React Flow render every node when one changes?', a: 'Usually because every node got a new object, or because a callback or the list of node types is created again on each render. Keep unchanged nodes as the same objects, wrap node components in memo, and define callbacks and node types once.' },
    ],
    teaser: 'Twelve seconds of work for one changed word. How I got it to 0.6, the round that made panning slower, and the speed-up I removed again.',
  },
  {
    path: '/writing/dead-websocket', kind: 'article', updated: '2027-01-01', published: '2027-01-01',
    title: 'WebSocket open but dead: why, and a fix | Joel Stephen',
    description: 'After a laptop slept, readyState said open and the WebSocket delivered nothing. How to reproduce it with a small proxy, and how to make sure no edit is lost.',
    heading: 'The WebSocket that was open and dead',
    share: ['The WebSocket', 'that was open', 'and dead'],
    lead: 'People edited a shared map, saw their changes on the screen, and lost them on the next refresh. Nothing had reported an error. The connection was dead, and the browser did not know.',
    root: { title: 'A dead connection', by: 'WebSockets, TypeScript', text: 'Open, silent, and going nowhere.', icon: 'plug' },
    cards: [
      { title: 'Make it happen', by: 'A proxy that freezes', text: 'A bug you can switch on is half solved.', icon: 'plug', to: 'make-it-happen-on-purpose' },
      { title: 'Expect an answer', by: '20 seconds of silence', text: 'Then open a new connection.', icon: 'chat', to: 'expect-an-answer-to-every-edit' },
      { title: 'Safe to repeat', by: 'The server remembers', text: 'An edit that arrives twice counts once.', icon: 'lock', to: 'make-it-safe-to-send-twice' },
      { title: 'Say what is true', by: 'Online or not', text: 'The page tells people when it is not connected.', icon: 'eye', to: 'tell-the-person' },
    ],
    blocks: [
      { title: 'What people saw', text: ['The canvas shows your edit at once and sends it to the server, which confirms it. That makes it feel quick, and it hides a problem: the screen looks the same whether or not the edit arrived.', 'It happened after a laptop had been asleep. The connection was gone, and the browser had not been told. It could stay that way for minutes.', 'This is normal behaviour, and it is documented. Browsers have no keepalive of their own for WebSockets, so they can [miss a broken connection until TCP gives up](https://websockets.readthedocs.io/en/stable/topics/keepalive.html). The protocol has a ping, but JavaScript in a page can\'t send one.'] },
      { title: 'Make it happen on purpose', text: ['Closing the connection does not reproduce this, because closing it sends a message. What I needed was a line that stays open and carries nothing.', 'So I put a proxy between the browser and the server, and froze it. I wrote a small version of that for this article, so you can do the same:'], code: `// Nothing is closed, so neither side is told. Bytes just stop arriving.
const freeze = ([a, b]) => { a.unpipe(b).pause(); b.unpipe(a).pause() }
const thaw = ([a, b]) => { a.pipe(b).pipe(a) }

process.stdin.on('data', () => {
  frozen = !frozen
  pairs.forEach(frozen ? freeze : thaw)
})`, file: 'examples/frozen-proxy/proxy.mjs', after: ['With the proxy frozen, I sent a message and asked the socket how it was doing. [`readyState`](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/readyState) was 1, which means open. `bufferedAmount` was 0, which means nothing is waiting to be sent. Both are true from where the browser sits, and the message was going nowhere.'] },
      { title: 'Expect an answer to every edit', text: ["You can't ask a WebSocket whether it works. You can only notice that nothing comes back.", 'The browser now expects an answer to every edit it sends. If 20 seconds pass in silence, it stops trusting the connection, opens a new one, and sends the unanswered edits again. I wrote a small client for this article that does the same:'], code: `const expect = () => { clearTimeout(timer); timer = waiting.size && setTimeout(open, patience) }

function open() {
  // The old one is not trusted any more, even if it says it is open.
  socket?.close()
  onState('connecting')
  const mine = socket = new WebSocket(url)
  mine.onopen = () => { onState('online'); waiting.forEach((text) => mine.send(text)); expect() }
  mine.onmessage = ({ data }) => { waiting.delete(JSON.parse(data).id); expect() }
  mine.onclose = () => { if (mine === socket) setTimeout(() => mine === socket && open(), 1000) }
  // A connection that never opens gets the same patience.
  clearTimeout(timer)
  timer = setTimeout(open, patience)
}`, file: 'examples/frozen-proxy/client.mjs', after: ['I ran it through the frozen proxy. The edit stayed in `waiting` while the socket still said it was online. After the thaw the server got it twice, from the old connection and from a new one, and applied it once.', 'A ping on a timer does part of this, and it also notices a dead line while nobody is typing. Waiting for answers to real edits catches something a ping misses: a server that is up and answering pings, but has stopped processing. If people mostly read, you want both.'] },
      { title: 'Make it safe to send twice', text: ['Sending again brings a new risk. Perhaps the edit did arrive, and only the answer was lost. Then "add a step" would add two.', 'So every edit carries an ID, and the server remembers the most recent 512 of them for each map. If it sees one again, it does not apply it a second time. I built this with the other engineers who work on that service.', 'I tested the lost answer too, with the small client and a server that kept quiet once. The edit was sent twice and applied once.', 'An edit can also be refused. Then only that edit is taken back on the screen, and the others in the group stay.'], flow: { name: 'One edit on a dead connection', steps: [
        { title: 'You rename a step', text: 'The screen shows the new name. The edit goes out with an ID and stays on a list.' },
        { title: 'Nothing comes back', text: 'The socket still says it is open.' },
        { title: '20 seconds later, a new connection', text: 'Everything on the list is sent again, with the same IDs.' },
        { title: 'The server answers', text: 'It applies the edit if the ID is new, and only confirms it if not.' },
        { title: 'The edit leaves the list', text: 'Now it is safe to refresh.' },
      ] } },
      { title: 'Tell the person', text: ['The page shows whether it is online, reconnecting or offline, and it does not accept edits while it is offline. That feels strict. The alternative is work that looks saved, and that is how this started.'] },
      { title: 'What I would test', text: ['Freeze the line at three moments: before an edit, between the edit and its answer, and during a reconnect. After each one, refresh the page and see whether the edit is still there, once.', `The proxy and the client are [on GitHub](${code}/frozen-proxy), about 30 lines each with no dependencies. [Process Discovery](/work/process-discovery) is the product this came from. Sending edits again is half of the story, and [undoing them with other people around](/writing/who-owns-undo) is the other half.`] },
    ],
    questions: [
      { q: 'Why does a WebSocket stay open when the connection is dead?', a: 'The browser only knows a connection has ended when it is told, or when sending fails for long enough. If the network disappears without a message, for example when a laptop sleeps, readyState stays at 1 (open).' },
      { q: 'How do I detect a dead WebSocket?', a: 'Expect an answer to what you send, and set a time limit. When it passes in silence, open a new connection and send the unanswered messages again, with an ID so the server can ignore repeats.' },
      { q: 'Can JavaScript in a browser send a WebSocket ping?', a: 'No. The protocol has ping and pong frames, but the browser API does not offer them. Send a small message of your own and have the server answer it.' },
    ],
    teaser: 'Edits appeared on the screen and were gone after a refresh. Reproducing a connection that is open and dead at once, and making sure no edit is lost.',
  },
  {
    path: '/writing/who-owns-undo', kind: 'article', updated: '2027-01-01', published: '2027-01-01',
    title: 'Undo in a collaborative editor with AI | Joel Stephen',
    description: 'Collaborative undo is hard once other people and an AI edit the same thing. Whose change it takes back, what counts as one step, and two bugs that taught me.',
    heading: 'Who owns undo in a collaborative editor with an AI?',
    share: ['Who owns undo?'],
    lead: 'On your own, undo takes back the last thing that happened. On a shared canvas, the last thing that happened was probably done by someone else.',
    root: { title: 'Shared undo', by: 'TypeScript, Python, WebSockets', text: 'Your last change, and nobody else\'s.', icon: 'users' },
    cards: [
      { title: 'Yours only', by: 'One history each', text: 'Undo never touches a change by someone else.', icon: 'users', to: 'undo-belongs-to-a-person' },
      { title: 'A new event', by: 'Not a rewind', text: 'The opposite change, sent like any other.', icon: 'layers', to: 'an-undo-is-a-new-change' },
      { title: 'One action, one step', by: 'However large', text: 'Moving ten cards is one undo.', icon: 'blocks', to: 'what-counts-as-one-step' },
      { title: 'The AI too', by: 'Same rules', text: 'What it changed can be taken back.', icon: 'cpu', to: 'when-the-ai-takes-something-back' },
    ],
    blocks: [
      { title: 'Undo belongs to a person', text: ["If I rename a step and you then move another, my undo should bring back the old name. It should not move your step back. So a shared undo can't be one list of everything that happened. Each person needs a history of their own.", 'In Process Discovery at Opus, the server keeps it, because the server already puts every edit in order. I worked on that service with other engineers. The browser asks for an undo, and matches the answer to its own request, so the button always names the right action.', 'If you build on Yjs, its [UndoManager](https://docs.yjs.dev/api/undo-manager) can do this in the browser. It only tracks the changes you tell it are yours.'], flow: { name: 'Two people, one undo', steps: [
        { title: 'I rename a step', text: 'My history: the rename.' },
        { title: 'You move another step', text: 'Your history: the move. Mine has not changed.' },
        { title: 'I press undo', text: 'The server takes the last change from my history and sends its opposite to everyone.' },
        { title: 'The old name is back', text: 'Your step stays where you put it.' },
      ] } },
      { title: 'An undo is a new change', text: ["You can't rewind a shared document, because other people's work has been added since. What you can do is make the opposite change now, and send it to everyone like any other edit.", 'That means every kind of change needs an opposite, and the opposite has to be written down when the change is made. Afterwards, the old name is gone. The idea in a few lines, not the code from Opus:'], code: `type Change =
  | { kind: 'rename'; id: string; from: string; to: string }
  | { kind: 'add'; step: Step }
  | { kind: 'remove'; step: Step }

function opposite(c: Change): Change {
  if (c.kind === 'rename') return { ...c, from: c.to, to: c.from }
  return { kind: c.kind === 'add' ? 'remove' : 'add', step: c.step }
}

// Last one first, or a step would be renamed after it was removed.
const undo = (action: Change[]) => action.toReversed().map(opposite)`, after: ['The first bug was here. An undo sent the original changes again, so it repeated what it should have taken back.'] },
      { title: 'What counts as one step', text: ['Someone selects ten steps and drags them. That is one action to them, so it has to be one undo. The same goes for deleting a few steps and a note together. They travel as one group.', 'The server sometimes adds corrections of its own, for example to mark a new first step. Those go into the same group as the edit that caused them. Otherwise the first undo would take back something the person never did.'] },
      { title: 'Saving less than you have', text: ['Two people can work on the same step at the same time, one on the description and one on the owner. If a save sends the whole step, the second save wipes out the first.', 'A save now only sends the fields that person changed. It helps undo as well, because the opposite of a small change is small.'] },
      { title: 'When the AI takes something back', text: ["The assistant edits the same canvas through the same server, and its bulk edits are one step each. You can also ask it to take something back.", 'That was the second bug. When it did, the browser saw an ordinary new change. A new change clears the redo list, so the redo that should have been there was gone. The server now marks a change that replays history, and the browser moves the entry to the other list.'] },
      { title: 'What I would decide first', text: ['Before any code, I would write down three answers. Whose change does undo take back? What is one action? And what happens when the thing you want to undo has been changed by someone else since?', 'The last one has no answer that suits everybody. Pick one, and say so on the screen. There is more about how edits travel, and [how they get lost](/writing/dead-websocket), in [Process Discovery](/work/process-discovery), and you can try undo on [a canvas with 10,000 steps](/work/canvases/try).'] },
    ],
    questions: [
      { q: 'How should undo work in a collaborative editor?', a: "It should take back your own last change and leave everyone else's alone. Do it by sending the opposite change as a new edit, not by rewinding the document." },
      { q: 'How do I undo only my own changes in Yjs?', a: 'Make your changes in a transaction with an origin of your own, and pass that origin in trackedOrigins when you create the UndoManager. It leaves changes from any other origin alone. An AI that edits the document needs its own origin too, or its changes land in your history.' },
    ],
    teaser: "The last thing that happened was probably done by someone else. Whose change undo takes back, what counts as one step, and two bugs that taught me.",
  },
]
