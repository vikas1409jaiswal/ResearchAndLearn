// Jacobi and Gauss–Seidel iteration for a 3 × 3 system.

export type Method = 'jacobi' | 'seidel'

/** One sweep over the equations. Gauss–Seidel uses each new value at once. */
export function sweep(A: number[][], b: number[], x: number[], method: Method): number[] {
  const next = [...x]
  for (let i = 0; i < b.length; i++) {
    const from = method === 'seidel' ? next : x
    let sum = b[i]
    for (let j = 0; j < b.length; j++) if (j !== i) sum -= A[i][j] * from[j]
    next[i] = sum / A[i][i]
  }
  return next
}

export function iterate(A: number[][], b: number[], x0: number[], method: Method, steps: number): number[][] {
  const out = [x0]
  for (let k = 0; k < steps; k++) out.push(sweep(A, b, out[k], method))
  return out
}

/** Factor by which the error shrinks per sweep in the long run: the spectral radius, estimated. */
export function radius(A: number[][], method: Method, sweeps = 200): number {
  // The error obeys the same iteration with b = 0; the mean growth over many sweeps tends to the radius
  let x = [1, 0.7, -0.4],
    logs = 0
  const zero = [0, 0, 0]
  for (let k = 0; k < sweeps; k++) {
    x = sweep(A, zero, x, method)
    const size = Math.hypot(...x)
    if (size === 0) return 0
    if (k >= sweeps / 2) logs += Math.log(size)
    x = x.map((v) => v / size)
  }
  return Math.exp(logs / (sweeps / 2))
}

/** The matrix of the lab: 1 on the diagonal, c everywhere else. It is positive definite for −0.5 < c < 1. */
export const coupled = (c: number): number[][] => [
  [1, c, c],
  [c, 1, c],
  [c, c, 1],
]
