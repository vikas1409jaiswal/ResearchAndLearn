// Polynomial interpolation and quadrature.

export const runge = (x: number): number => 1 / (1 + 25 * x * x)

export type Nodes = 'equal' | 'chebyshev'

/** n points of [−1, 1] */
export const nodes = (kind: Nodes, n: number): number[] =>
  Array.from({ length: n }, (_, i) =>
    kind === 'equal' ? -1 + (2 * i) / (n - 1) : -Math.cos((Math.PI * (2 * i + 1)) / (2 * n)),
  )

/** The polynomial through (xs[i], ys[i]) at x, by Lagrange's formula. */
export function interpolate(xs: number[], ys: number[], x: number): number {
  return xs.reduce((sum, xi, i) => {
    let basis = 1
    for (let j = 0; j < xs.length; j++) if (j !== i) basis *= (x - xs[j]) / (xi - xs[j])
    return sum + ys[i] * basis
  }, 0)
}

export function trapezoid(f: (x: number) => number, a: number, b: number, n: number): number {
  const h = (b - a) / n
  let sum = (f(a) + f(b)) / 2
  for (let i = 1; i < n; i++) sum += f(a + i * h)
  return h * sum
}

/** Simpson's rule on n strips, n even. */
export function simpson(f: (x: number) => number, a: number, b: number, n: number): number {
  const h = (b - a) / n
  let sum = f(a) + f(b)
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h)
  return (h * sum) / 3
}

/** Two-point Gauss rule on [a, b]: exact for cubics. */
export function gauss2(f: (x: number) => number, a: number, b: number): number {
  const mid = (a + b) / 2,
    half = (b - a) / 2
  return half * (f(mid - half / Math.sqrt(3)) + f(mid + half / Math.sqrt(3)))
}
