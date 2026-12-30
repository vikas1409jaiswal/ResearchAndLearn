// Root finding: the three methods of the lesson, and Newton's method in the complex plane.
import { cabs, cdiv, csub, peval, type Cx } from '@shared/numeric'

export type Real = (x: number) => number

/** Midpoints of an interval [a, b] on which f changes sign. */
export function bisection(f: Real, a: number, b: number, steps: number): number[] {
  const out: number[] = []
  for (let k = 0; k < steps; k++) {
    const m = (a + b) / 2
    out.push(m)
    if (f(a) * f(m) <= 0) b = m
    else a = m
  }
  return out
}

export function newton(f: Real, slope: Real, x: number, steps: number): number[] {
  const out = [x]
  for (let k = 0; k < steps; k++) out.push((x -= f(x) / slope(x)))
  return out
}

export function secant(f: Real, a: number, b: number, steps: number): number[] {
  const out = [a, b]
  for (let k = 0; k < steps && f(b) !== f(a); k++) {
    const next = b - (f(b) * (b - a)) / (f(b) - f(a))
    a = b
    b = next
    out.push(b)
  }
  return out
}

export type Poly = 'cube' | 'fourth' | 'trap'

/** Coefficients, highest power first */
export const POLYNOMIALS: Record<Poly, number[]> = {
  cube: [1, 0, 0, -1], // z³ − 1
  fourth: [1, 0, 0, 0, -1], // z⁴ − 1
  trap: [1, 0, -2, 2], // z³ − 2z + 2, on which Newton can cycle
}

const derivative = (p: number[]) => p.slice(0, -1).map((c, i) => c * (p.length - 1 - i))

export interface Run {
  /** Steps taken until the step was smaller than the tolerance */
  steps: number
  end: Cx
  converged: boolean
}

export function newtonComplex(p: number[], z: Cx, max = 30, tolerance = 1e-6): Run {
  const slope = derivative(p)
  for (let k = 0; k < max; k++) {
    const step = cdiv(peval(p, z), peval(slope, z))
    z = csub(z, step)
    if (cabs(step) < tolerance) return { steps: k + 1, end: z, converged: cabs(peval(p, z)) < 1e-3 }
  }
  return { steps: max, end: z, converged: false }
}

/** The points of a Newton run, for drawing its path. */
export function newtonPath(p: number[], z: Cx, max = 30): Cx[] {
  const slope = derivative(p)
  const out = [z]
  for (let k = 0; k < max && cabs(peval(p, z)) > 1e-9; k++) {
    z = csub(z, cdiv(peval(p, z), peval(slope, z)))
    out.push(z)
  }
  return out
}
