import type { Table as Of } from '@/content/pages'

/** Before and after, with how it was measured right underneath. It scrolls by itself on a narrow screen. */
export const Table = ({ of: t }: { of: Of }) => (
  <figure className="overflow-hidden rounded-2xl bg-card shadow-(--lift-1)">
    <div tabIndex={0} role="region" aria-label={t.name} className="overflow-x-auto">
      <table className="w-full text-left text-base">
        <thead><tr className="border-b text-sm text-muted-foreground">{t.head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold not-first:whitespace-nowrap">{h}</th>)}</tr></thead>
        <tbody>
          {t.rows.map(([name, ...rest]) => (
            <tr key={name} className="border-b last:border-0">
              <th scope="row" className="px-4 py-3 leading-snug font-medium">{name}</th>
              {rest.map((c, i) => <td key={i} className={`px-4 py-3 whitespace-nowrap ${i === rest.length - 1 ? 'font-semibold' : 'text-muted-foreground'}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <figcaption className="border-t px-4 py-3 text-sm leading-relaxed text-pretty text-muted-foreground">{t.note}</figcaption>
  </figure>
)
