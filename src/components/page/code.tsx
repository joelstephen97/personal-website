import { tokens, type Token } from '@/lib/code'
import { site } from '@/content/site'
import { Copy } from './copy'

const ink: Record<NonNullable<Token['kind']>, string> = { word: 'var(--pd)', name: 'var(--ai)', text: 'var(--ss-ink)', number: 'var(--person)', note: 'var(--ink-3)' }
/** A piece of code from this site, with a link to the file it comes from. */
export const Code = ({ text, file }: { text: string; file?: string }) => (
  <figure className="lift overflow-hidden rounded-[1.125rem] bg-card">
    <figcaption className="flex items-center justify-between gap-3 border-b pl-4 text-[.875rem] font-[560] text-muted-foreground">
      {file ? <a href={`${site.github}/personal-website/blob/main/${file}`} className="link flex min-h-11 items-center">{file}</a> : <span className="flex min-h-11 items-center">TypeScript</span>}
      <Copy text={text} />
    </figcaption>
    <pre tabIndex={0} aria-label={file ? `Code from ${file}` : 'Code'} className="overflow-x-auto p-4 font-mono text-[.875rem] leading-[1.65] text-foreground"><code>{tokens(text).map((t, i) => (t.kind ? <span key={i} style={{ color: ink[t.kind] }}>{t.text}</span> : t.text))}</code></pre>
  </figure>
)
