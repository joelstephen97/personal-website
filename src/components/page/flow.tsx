import type { Flow as Of } from '@/content/pages'

/** Something that happens in order, drawn like the cards and lines of the canvases. It is an ordinary list underneath. */
export const Flow = ({ of: f }: { of: Of }) => (
  <figure className="rounded-2xl bg-card p-5 shadow-(--lift-1)">
    <figcaption className="text-sm font-semibold text-muted-foreground">{f.name}</figcaption>
    <ol className="mt-4">
      {f.steps.map((s) => (
        <li key={s.title} className="relative pb-5 pl-7 before:absolute before:top-3 before:bottom-[-.25rem] before:left-[.4375rem] before:w-0.5 before:bg-(--hue) before:opacity-45 last:pb-0 last:before:hidden">
          <i aria-hidden className="absolute top-1.5 left-0.5 size-3 rounded-full bg-(--hue)" />
          <p className="leading-snug font-semibold text-pretty">{s.title}</p>
          <p className="mt-1 text-base leading-relaxed text-pretty text-muted-foreground">{s.text}</p>
        </li>
      ))}
    </ol>
  </figure>
)
