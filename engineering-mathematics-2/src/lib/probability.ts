// Probability for the labs: Bayes' theorem, the bivariate normal density and the Galton board.

export interface Screening {
  /** P(condition) */
  prior: number
  /** P(positive | condition) */
  sensitivity: number
  /** P(negative | no condition) */
  specificity: number
}

export function bayes({ prior, sensitivity, specificity }: Screening) {
  const truePositive = prior * sensitivity
  const falseNegative = prior * (1 - sensitivity)
  const falsePositive = (1 - prior) * (1 - specificity)
  const trueNegative = (1 - prior) * specificity
  const positive = truePositive + falsePositive
  return {
    truePositive,
    falseNegative,
    falsePositive,
    trueNegative,
    positive,
    /** P(condition | positive); 0 when a positive result is impossible */
    posterior: positive > 0 ? truePositive / positive : 0,
  }
}

export interface Bivariate {
  sx: number
  sy: number
  /** Correlation, between −1 and 1 (not including them) */
  rho: number
}

/** Density of a normal pair with zero means. */
export function density({ sx, sy, rho }: Bivariate, x: number, y: number): number {
  const u = x / sx,
    v = y / sy,
    k = 1 - rho * rho
  return Math.exp(-(u * u - 2 * rho * u * v + v * v) / (2 * k)) / (2 * Math.PI * sx * sy * Math.sqrt(k))
}

/** Mean and standard deviation of Y when X = x is known. */
export const given = ({ sx, sy, rho }: Bivariate, x: number) => ({
  mean: (rho * sy * x) / sx,
  sd: sy * Math.sqrt(1 - rho * rho),
})

/** Numbers from 0 to 1 that depend only on the seed (mulberry32), so a picture can be drawn again. */
export function uniform(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A standard normal number from two uniform ones (Box–Muller). */
export const standardNormal = (next: () => number): number =>
  Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next())

/** P(K = k) for the number of successes in n trials. */
export function binomial(n: number, p: number, k: number): number {
  let c = 1
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i
  return c * p ** k * (1 - p) ** (n - k)
}

/** The path of each ball through `rows` rows of pins: 1 for a step to the right, 0 to the left. */
export function galton(rows: number, p: number, balls: number, seed = 1): number[][] {
  const next = uniform(seed)
  return Array.from({ length: balls }, () => Array.from({ length: rows }, () => (next() < p ? 1 : 0)))
}

/** How many balls ended in each of the rows + 1 bins. */
export function bins(paths: number[][], rows: number): number[] {
  const count = Array.from({ length: rows + 1 }, () => 0)
  for (const path of paths) count[path.reduce((sum, step) => sum + step, 0)]++
  return count
}
