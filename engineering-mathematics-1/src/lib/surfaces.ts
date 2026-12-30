/** The quadratic surface f = (a x² + 2b x y + c y²)/2, its derivatives and its extremes on a circle. */
export interface Form {
  a: number
  b: number
  c: number
}

export const value = ({ a, b, c }: Form, x: number, y: number): number =>
  (a * x * x + 2 * b * x * y + c * y * y) / 2

export const gradient = ({ a, b, c }: Form, x: number, y: number): [number, number] => [
  a * x + b * y,
  b * x + c * y,
]

export type Kind = 'minimum' | 'maximum' | 'saddle' | 'inconclusive'

/** The second-derivative test at the stationary point (0, 0). */
export function classify({ a, b, c }: Form): Kind {
  const det = a * c - b * b
  if (det < -1e-12) return 'saddle'
  if (det <= 1e-12) return 'inconclusive'
  return a > 0 ? 'minimum' : 'maximum'
}

/**
 * Smallest and largest value on the circle x² + y² = r², and a unit direction of each.
 * Lagrange's condition makes these the eigenvalues and eigenvectors of the Hessian.
 */
export function onCircle(form: Form, r: number) {
  const { a, b, c } = form
  const mean = (a + c) / 2,
    half = Math.hypot((a - c) / 2, b)
  // The direction of the larger eigenvalue
  const angle = Math.atan2(2 * b, a - c) / 2
  const most: [number, number] = [Math.cos(angle), Math.sin(angle)]
  return {
    max: ((mean + half) * r * r) / 2,
    min: ((mean - half) * r * r) / 2,
    maxAt: most,
    minAt: [-most[1], most[0]] as [number, number],
  }
}
