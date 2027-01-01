# Two Next.js zones behind one address

The app behind [Next.js Multi-Zones: what the split really costs](https://joelstephen.dev/writing/nextjs-multi-zones). `web` is the default zone and answers `/` and `/products`. `docs` is a second app that owns `/docs`.

```bash
pnpm install
pnpm build
pnpm start:docs   # port 3201
pnpm start:web    # port 3200, in a second terminal
```

Open http://localhost:3200. With both running, `pnpm measure` times the clicks in Chrome through a proxy that adds 150 ms to every request and shares 1.6 Mbit/s.

| File | What it shows |
| --- | --- |
| `web/next.config.ts` | The rewrites that hand `/docs` and its files to the second zone |
| `docs/next.config.ts` | `assetPrefix`, so the two zones never ask for each other's scripts |
| `shared/nav.tsx` | `Link` inside a zone, a plain `a` across the border |
| `web/app/rules.tsx` | Speculation Rules, which open the other zone before the click |
| `shared/base.css` | A view transition over the page load |
