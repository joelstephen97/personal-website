# joelstephen.dev

My personal site: [joelstephen.dev](https://joelstephen.dev). The home page is one long canvas: cards you can pick up and throw, lines that follow, and an agent that answers questions by placing cards. Behind it, each piece of work has a page of its own.

## Run it

```bash
pnpm install
pnpm dev
```

`pnpm check` runs the types, the linter and the tests. To try the live part, run `pnpm dev` in `live/` too, and set `NEXT_PUBLIC_LIVE_URL=ws://localhost:5330/live`.

## How it works

**The text is ordinary HTML.** React renders every card in reading order on the server, so the page reads properly without JavaScript, in a screen reader and in search.

**The canvas is a small engine, not a library** (`src/lib/canvas`). `Stage` takes the rendered cards, asks [dagre](https://github.com/dagrejs/dagre) where each one belongs, and moves them itself with springs. React takes no part in the motion. All stages share one animation loop, which stops when nothing is moving.

| File | Job |
| --- | --- |
| `stage.ts` | Cards, lines and cursors on one canvas: dragging, throwing, keyboard control |
| `spring.ts`, `loop.ts` | The spring maths, and the shared loop |
| `layout.ts` | Turns a graph into positions |
| `room.ts` | Works out how neighbours step aside for a card that is being held |
| `wire.ts` | Picks which side of a card a line uses, and draws it |

On a narrow screen the same cards sit in normal page flow and the engine only draws the lines.

**A second engine draws 10,000 steps.** `/work/canvases/try` uses one canvas element instead of HTML cards (`src/lib/board`). It looks up what is on screen in a grid, draws less detail from far away, batches its drawing calls, and works out the layout in a web worker. Each of those has a switch on the page.

**The agent can't make things up.** Everything it can say is in `src/content/facts.ts`. A question picks facts from that list. With a Cloudflare Workers AI key set, a small open model does the picking (`src/app/api/ask`). Without one, or if it is slow, matching in the browser does (`src/lib/ask`). The page says which one answered. A pasted job post is only ever read in the browser.

**React Flow plays a film.** `/work/canvases/react-flow` is the only page that uses a canvas library. `src/lib/film` holds the film: `film.ts` is a function from a time to a picture, `director.ts` puts that picture on a React Flow canvas and steps aside when someone takes hold of it, and `rope.ts` hangs the lines. Under it are seven small canvases (`src/components/flow`), one for each feature. They load when the reader gets close to them.

**Visitors share the canvas.** People see each other's cursors in groups of up to 30, next to a count of everyone on the page, and a card moved by one person moves for their group. A small Cloudflare Worker in `live/` passes the messages on (`src/lib/live`). It bundles them, and only sends what is on someone's screen. A name is the only thing anyone can write, and it is checked on both ends. The server only remembers which steps of the big canvas were moved, and forgets them when the last person leaves. Questions, answers and pasted jobs are never shared. Without the server, the page works the same for one person.

**Counting visits.** Vercel counts visits without cookies. The Worker counts CV downloads, emails, store clicks and canvas tries: one number per day each, with nothing about the visitor. They are in the `counts` table of the `Tally` object: Cloudflare dashboard, Durable Objects, `Tally`, Data Studio, object name `tally`. Google Analytics only loads after a visitor says yes, and only if an ID is set.

**The content lives in `src/content`.** Every page, the structured data, the sitemap, the share pictures and `/llms.txt` are built from it. Ask for any page with the header `Accept: text/markdown` and you get it as Markdown, from `src/lib/markdown.ts`. To add a page, add an entry to `pages.ts`; the tests check its title, its description, its links and what it leaves out. The CV is `cv/cv.html`, and `pnpm cv` prints it to a PDF.

## Publishing

A push to `main` publishes everything. Vercel builds the site, and GitHub Actions (`.github/workflows/ci.yml`) runs the checks, publishes the Worker in `live/` to Cloudflare, then makes sure a visitor can connect. Pull requests only run the checks. It needs two repository secrets: `CLOUDFLARE_API_TOKEN`, made from Cloudflare's "Edit Cloudflare Workers" template, and `CLOUDFLARE_ACCOUNT_ID`.

## Keyboard

Tab reaches a canvas. Arrow keys walk between its cards, and Alt with an arrow key moves the card you're on.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Motion, Animate UI, shadcn conventions, [Libraries.dev](https://libraries.dev) effects, dagre, Lucide and Simple Icons. Set in a cut of Mona Sans (OFL, see `src/fonts`).

## Licence

The code is under the licence in `LICENSE`. The words about me, and the CV, are mine.
