/** Taylor polynomials about 0, with the Lagrange bound on the error. */
export type Fn = 'exp' | 'sin' | 'log'

export const FUNCTIONS: Record<Fn, (x: number) => number> = { exp: Math.exp, sin: Math.sin, log: Math.log1p }

export function factorial(n: number): number {
  let product = 1
  for (let k = 2; k <= n; k++) product *= k
  return product
}

/** Coefficient of x^k. */
export function coefficient(fn: Fn, k: number): number {
  if (fn === 'exp') return 1 / factorial(k)
  if (fn === 'sin') return k % 2 ? (k % 4 === 1 ? 1 : -1) / factorial(k) : 0
  return k ? (k % 2 ? 1 : -1) / k : 0
}

export function taylor(fn: Fn, x: number, n: number): number {
  let sum = 0
  for (let k = 0; k <= n; k++) sum += coefficient(fn, k) * x ** k
  return sum
}

/** Largest possible size of f(x) - T_n(x); for the logarithm x must be above -1. */
export function remainderBound(fn: Fn, x: number, n: number): number {
  const power = Math.abs(x) ** (n + 1)
  if (fn === 'exp') return (power * Math.max(1, Math.exp(x))) / factorial(n + 1)
  if (fn === 'sin') return power / factorial(n + 1)
  if (x <= -1) return Infinity
  return power / ((n + 1) * Math.min(1, 1 + x) ** (n + 1))
}
