/** My pull requests, counted on 25 December 2026. Release merges and reverts are left out, so these are pieces of work. */
export const record = { merged: 1111, atWork: 985, own: 126, reviewed: 730, from: '26 June 2025', to: '24 December 2026' } as const
export const proof = [
  { value: '1,100+', name: 'pull requests merged in 18 months' },
  { value: '730', name: 'pull requests reviewed for others' },
] as const

/** By the month I opened them in. */
export const months: { name: string; year: number; n: number }[] = ([
  [2025, 'June', 1], [2025, 'July', 20], [2025, 'August', 19], [2025, 'September', 51], [2025, 'October', 83], [2025, 'November', 65], [2025, 'December', 20],
  [2026, 'January', 57], [2026, 'February', 38], [2026, 'March', 41], [2026, 'April', 59], [2026, 'May', 45], [2026, 'June', 42], [2026, 'July', 38], [2026, 'August', 57], [2026, 'September', 163], [2026, 'October', 93], [2026, 'November', 109], [2026, 'December', 110],
] as const).map(([year, name, n]) => ({ year, name, n }))

/** The same pull requests by what they were for. Together they are all of them. */
export const areas: { name: string; n: number; to?: string }[] = [
  { name: 'Process Discovery, its canvas and its AI agent', n: 414, to: '/work/process-discovery' },
  { name: 'Workflow builder', n: 305, to: '/work/canvases#the-workflow-canvas' },
  { name: 'Product pages, from sign-in to marketplaces', n: 146 },
  { name: 'My own developer tools', n: 126, to: '/work/own-projects#tools-for-my-own-work' },
  { name: 'Configuration portal and feature flags', n: 61, to: '/work/configuration-portal' },
  { name: 'Tests, builds and releases', n: 22 },
  { name: 'Document editor', n: 21, to: '/work/canvases#the-document-canvas' },
  { name: 'Software Factory', n: 16, to: '/work/software-factory' },
]
