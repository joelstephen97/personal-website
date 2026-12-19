/** Everything the site counts. A count is a number per day, with nothing about who it was. */
export const COUNTED = ['cv', 'email', 'canvas', 'store chrome', 'store firefox', 'visitor Hiring', 'visitor An engineer', 'visitor Just looking'] as const
export type Counted = (typeof COUNTED)[number]
export const isCounted = (v: string): v is Counted => (COUNTED as readonly string[]).includes(v)
