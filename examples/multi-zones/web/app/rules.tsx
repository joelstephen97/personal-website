/** Asks the browser to load a docs page in the background when someone points at a link to it. Browsers that don't know this ignore it. */
export function Rules() {
  const rules = { prerender: [{ where: { href_matches: '/docs*' }, eagerness: 'moderate' }] }
  return <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify(rules) }} />
}
