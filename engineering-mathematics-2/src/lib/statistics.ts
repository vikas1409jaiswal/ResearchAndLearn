// Confidence intervals and least squares.
import { standardNormal, uniform } from './probability.ts'

/** Two-sided normal quantiles: the z with P(−z < Z < z) = level */
export const Z_VALUE = { '80': 1.2816, '90': 1.6449, '95': 1.96, '99': 2.5758 } as const
export type Level = keyof typeof Z_VALUE

export interface Interval {
  mean: number
  low: number
  high: number
  /** Whether the true mean lies inside */
  covers: boolean
}

/** `count` samples of size n from a normal population with known σ, each with its interval for μ. */
export function intervals(
  mu: number,
  sigma: number,
  n: number,
  level: Level,
  count: number,
  seed: number,
): Interval[] {
  const next = uniform(seed)
  const half = (Z_VALUE[level] * sigma) / Math.sqrt(n)
  return Array.from({ length: count }, () => {
    let sum = 0
    for (let i = 0; i < n; i++) sum += mu + sigma * standardNormal(next)
    const mean = sum / n
    return { mean, low: mean - half, high: mean + half, covers: Math.abs(mean - mu) <= half }
  })
}

/** The line y = a + b x with the least sum of squared vertical distances. */
export function leastSquares(points: [number, number][]) {
  const n = points.length
  const mx = points.reduce((s, p) => s + p[0], 0) / n
  const my = points.reduce((s, p) => s + p[1], 0) / n
  const sxx = points.reduce((s, p) => s + (p[0] - mx) ** 2, 0)
  const sxy = points.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0)
  const slope = sxy / sxx
  return { slope, intercept: my - slope * mx }
}
