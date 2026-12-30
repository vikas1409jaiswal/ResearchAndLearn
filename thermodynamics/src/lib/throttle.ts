/**
 * Throttling of a van der Waals gas in reduced variables, with cv/R = 2.5 and energy in units of pc·vc:
 * h = (20/3) T − 3/v + p v.
 */
import { maxwell, pVdw, spinodals } from './vdw.ts'

export const enthalpy = (T: number, v: number) => (20 / 3) * T - 3 / v + pVdw(v, T) * v

/** Volume of the stable single phase at (T, p). */
export function volume(T: number, p: number) {
  const sat = maxwell(T)
  let lo = 1 / 3 + 1e-9,
    hi = (8 * T) / (3 * p) + 1
  // Below the critical temperature take the branch that is stable at this pressure
  if (sat) {
    if (p > sat.p) hi = spinodals(T)[0]
    else lo = spinodals(T)[1]
  }
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (pVdw(mid, T) > p) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

function satTemperature(p: number) {
  let lo = 0.3,
    hi = 0.9999
  for (let i = 0; i < 45; i++) {
    const mid = (lo + hi) / 2
    if (maxwell(mid)!.p < p) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/** Temperature, and quality when it is a mixture, of the state with enthalpy h at pressure p. */
export function atEnthalpy(h: number, p: number): { T: number; x: number | null } {
  if (p < 0.996) {
    const T = satTemperature(p)
    const hf = enthalpy(T, volume(T, p * 1.000001)),
      hg = enthalpy(T, volume(T, p * 0.999999))
    if (h >= hf && h <= hg) return { T, x: (h - hf) / (hg - hf) }
  }
  let lo = 0.3,
    hi = 10
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (enthalpy(mid, volume(mid, p)) < h) lo = mid
    else hi = mid
  }
  return { T: (lo + hi) / 2, x: null }
}

/** Temperature on the inversion curve at volume v: μ_JT = 0 where (∂v/∂T)_p = v/T. */
export const inversionT = (v: number) => 6.75 * (1 - 1 / (3 * v)) ** 2

/** μ_JT = (∂T/∂p)_h by differences. Positive means the gas cools on throttling. */
export function jouleThomson(T: number, p: number) {
  const h = enthalpy(T, volume(T, p)),
    d = 1e-4
  return (atEnthalpy(h, p + d).T - atEnthalpy(h, p - d).T) / (2 * d)
}
