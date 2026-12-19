/** Names are the only thing a visitor can write for others to read, so this decides what they can be. */
export const LONGEST = 20

const TAKEN = /^(?:joel|joel stephen|stephen|agent|thinking|admin|you)$/i
const MARK = ' (visitor)'
const SCRIPTS = ['Latin', 'Arabic', 'Devanagari', 'Malayalam', 'Cyrillic', 'Greek', 'Hebrew', 'Tamil', 'Bengali', 'Thai', 'Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Hangul'].map((s) => new RegExp(`^[\\p{Script=${s}}\\p{M}0-9 '.-]+$`, 'u'))

export type Why = 'letter' | 'long' | 'number' | 'link' | 'mixed'
/** Each reason says what to do, not what went wrong. */
export const advice: Record<Why | 'rude' | 'soon' | 'lost', string> = {
  letter: 'Add at least one letter.',
  long: `Keep it to ${LONGEST} characters.`,
  number: 'Keep numbers short, like Sam 2.',
  link: 'Leave out web addresses.',
  mixed: 'Use letters from one alphabet.',
  rude: 'Please pick a different name.',
  soon: 'That was quick. Try again in a second.',
  lost: "Your name didn't get through. Please try again.",
}

/** What is left of the text as someone types. Anything a name can't hold never appears, so there is nothing to explain. */
export const typed = (v: string) => [...v.normalize('NFKC').replace(/[^\p{L}\p{M}0-9 '’.-]/gu, '').replace(/’/g, "'").replace(/\s+/g, ' ').trimStart()].slice(0, LONGEST).join('')

/** The name as its owner typed it, without the mark. */
export const bare = (v: string) => (v.endsWith(MARK) ? v.slice(0, -MARK.length) : v)

/** A name fit to show to strangers, or the reason it isn't. One alphabet at a time, so nobody can pass for someone else with lookalike letters. */
export function check(v: unknown): { name: string } | { why: Why } {
  if (typeof v !== 'string' || v.length > 80) return { why: 'long' }
  const name = bare(v.normalize('NFKC').replace(/\s+/g, ' ').trim())
  if (!/\p{L}/u.test(name)) return { why: 'letter' }
  if ([...name].length > LONGEST) return { why: 'long' }
  // Long enough for "Sam 2", too short for a phone number.
  if (name.replace(/[^0-9]/g, '').length > 3) return { why: 'number' }
  // A dot between letters reads as a web address.
  if (/\.\S/.test(name) && !/^(?:\p{L}\.)+(?: |$)/u.test(name)) return { why: 'link' }
  if (/\p{M}{3}/u.test(name) || !SCRIPTS.some((s) => s.test(name))) return { why: 'mixed' }
  // A visitor can be called Joel too. The label just makes clear which one.
  return { name: TAKEN.test(name) ? name + MARK : name }
}
export const cleanName = (v: unknown) => {
  const r = check(v)
  return 'name' in r ? r.name : null
}
