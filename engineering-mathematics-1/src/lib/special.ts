/** Legendre polynomials, Bessel functions of the first kind and real spherical harmonics. */
import { factorial } from './series.ts'

/** Associated Legendre function P_l^m(x) for 0 ≤ m ≤ l, without the (-1)^m sign. */
export function legendre(l: number, x: number, m = 0): number {
  // P_m^m = (2m-1)!! (1-x²)^(m/2), then the recurrence in l
  let pmm = 1
  for (let k = 1; k <= m; k++) pmm *= (2 * k - 1) * Math.sqrt(Math.max(0, 1 - x * x))
  if (l === m) return pmm
  let previous = pmm,
    current = x * (2 * m + 1) * pmm
  for (let n = m + 2; n <= l; n++)
    [previous, current] = [current, ((2 * n - 1) * x * current - (n + m - 1) * previous) / (n - m)]
  return current
}

/** J_n(x) by its power series; accurate for the arguments used here (|x| ≤ 20). */
export function besselJ(n: number, x: number): number {
  let term = (x / 2) ** n / factorial(n),
    sum = term
  for (let k = 1; k <= 60; k++) {
    term *= -((x / 2) ** 2) / (k * (k + n))
    sum += term
  }
  return sum
}

/** Real spherical harmonic, normalised over the unit sphere; cos mθ for m ≥ 0, sin |m|θ for m < 0. */
export function harmonic(l: number, m: number, phi: number, theta: number): number {
  const k = Math.abs(m)
  const size = Math.sqrt(((2 * l + 1) / (4 * Math.PI)) * (factorial(l - k) / factorial(l + k)))
  const around = m === 0 ? 1 : Math.SQRT2 * (m > 0 ? Math.cos(k * theta) : Math.sin(k * theta))
  return size * legendre(l, Math.cos(phi), k) * around
}
