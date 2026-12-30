// Printing a lesson: derivations open, and each lab picture stands still in the place of its canvas.

/** A canvas of a 3D view can be drawn on request (three/Scene.tsx). */
type Drawable = HTMLCanvasElement & { draw?: () => void }

export function preparePrinting(): () => void {
  let undo: (() => void)[] = []
  const before = () => {
    for (const details of document.querySelectorAll<HTMLDetailsElement>('main details.deriv:not([open])')) {
      details.open = true
      undo.push(() => (details.open = false))
    }
    for (const canvas of document.querySelectorAll<Drawable>('main canvas')) {
      if (!canvas.width || !canvas.height) continue
      // A 3D picture can be read only in the same turn in which it is drawn
      canvas.draw?.()
      const still = document.createElement('img')
      still.src = canvas.toDataURL()
      still.alt = canvas.getAttribute('aria-label') ?? 'Picture of the lab'
      still.className = 'still'
      canvas.after(still)
      canvas.classList.add('printed')
      undo.push(() => {
        still.remove()
        canvas.classList.remove('printed')
      })
    }
  }
  const after = () => {
    undo.forEach((step) => step())
    undo = []
  }
  window.addEventListener('beforeprint', before)
  window.addEventListener('afterprint', after)
  return () => {
    window.removeEventListener('beforeprint', before)
    window.removeEventListener('afterprint', after)
  }
}
