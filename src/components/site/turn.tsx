import { ViewTransition, type ReactNode } from 'react'

const turn = { 'nav-side': 'fade', 'nav-forward': 'forward', 'nav-back': 'back', space: 'none', default: 'fade' }
/** The part of the page that changes on the way to another. Deeper comes in from the right, back from the left, and the header stays where it is. */
export const Turn = ({ children }: { children: ReactNode }) => <ViewTransition enter={turn} exit={turn} default="none">{children}</ViewTransition>
