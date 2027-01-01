import type { Table as Of } from '@/content/pages'
import { Rich } from './rich'

/** Before and after, with how it was measured right underneath. It scrolls by itself on a narrow screen. */
export const Table = ({ of: t }: { of: Of }) => (
  <figure className="overflow-hidden rounded-2xl bg-card shadow-(--lift-1)">
    <div tabIndex={0} role="region" aria-label={t.name} className="overflow-x-auto">
      <table className="w-full text-left text-base">
        <thead><tr className="border-b text-sm text-muted-foreground">{t.head.map((h) => <th key={h} scope="col" className="px-3 py-3 sm:px-4 font-semibold not-first:whitespace-nowrap">{h}</th>)}</tr></thead>
        <tbody>
          {t.rows.map(([name, ...rest]) => (
            <tr key={name} className="border-b last:border-0">
              <th scope="row" className="px-3 py-3 sm:px-4 leading-snug font-medium"><Rich text={name!} /></th>
              {rest.map((c, i) => <td key={i} className={`px-3 py-3 sm:px-4 ${t.words ? 'leading-snug' : 'whitespace-nowrap'} ${i === rest.length - 1 && !t.words ? 'font-semibold' : 'text-muted-foreground'}`}><Rich text={c} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <figcaption className="border-t px-3 py-3 sm:px-4 text-sm leading-relaxed text-pretty text-muted-foreground">{t.note}</figcaption>
  </figure>
)
