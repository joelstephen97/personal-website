/** What a screen reader says about a card. The library's own words promise a delete key, and most canvases here have none. */
export const say = 'Press Enter to pick this card, then move it with the arrow keys.'
export const ariaLabelConfig = {
  'node.a11yDescription.default': say,
  'node.a11yDescription.keyboardDisabled': say,
  'node.a11yDescription.ariaLiveMessage': ({ direction }: { direction: string }) => `Moved ${direction}.`,
}
