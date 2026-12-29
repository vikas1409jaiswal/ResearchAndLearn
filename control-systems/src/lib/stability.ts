import { roots, routh } from '@shared/numeric'

export type Verdict = 'stable' | 'marginal' | 'repeated' | 'unstable'

/**
 * Stability of a system from its characteristic polynomial (highest power first).
 * marginal: simple roots on the imaginary axis, the others to its left. repeated: a repeated root on the axis, whose
 * response grows. unstable: roots in the right half-plane.
 */
export function verdict(p: number[]): Verdict {
  if (routh(p).changes) return 'unstable'
  const atZero = p.length - 1 - p.findLastIndex((c) => c !== 0)
  // A double root is found to about seven digits only
  const onAxis = roots(p.slice(0, p.length - atZero)).filter(([re]) => Math.abs(re) < 1e-6)
  if (!atZero && !onAxis.length) return 'stable'
  const isDouble = onAxis.some(([, y], i) => onAxis.some(([, w], j) => j < i && Math.abs(y - w) < 1e-3))
  return atZero > 1 || isDouble ? 'repeated' : 'marginal'
}
