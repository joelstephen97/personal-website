/** Every visitor gets a colour from the palette, apart from mine and the agent's. */
const colours = ['var(--ss)', 'var(--violet)', 'var(--wc)', 'var(--pd)', 'var(--sf)', 'var(--rose)']
export const colour = (id: number) => colours[id % colours.length]!
export const called = (p: { id: number; name?: string }) => p.name ?? `Visitor ${p.id + 1}`
