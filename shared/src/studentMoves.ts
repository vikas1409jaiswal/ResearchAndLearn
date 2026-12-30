// Whether the student has scrolled or used the page since the app last moved it for them.

const SIGNS = ['wheel', 'touchmove', 'keydown', 'pointerdown']

export function watchMoves(target: Pick<EventTarget, 'addEventListener'>) {
  let moved = false
  const note = () => {
    moved = true
  }
  for (const sign of SIGNS) target.addEventListener(sign, note, { passive: true, capture: true })
  return {
    moved: () => moved,
    /** The app has just moved the page: what counts is what the student does from here. */
    reset: () => {
      moved = false
    },
  }
}
