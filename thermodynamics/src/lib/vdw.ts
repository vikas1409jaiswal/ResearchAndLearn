/** The van der Waals gas in reduced variables: p = 8T/(3v − 1) − 3/v². */
export const pVdw = (v: number, T: number) => (8 * T) / (3 * v - 1) - 3 / (v * v)

function bisect(f: (x: number) => number, a: number, b: number) {
  const low = f(a) < 0
  for (let i = 0; i < 60; i++) {
    const mid = (a + b) / 2
    if (f(mid) < 0 === low) a = mid
    else b = mid
  }
  return (a + b) / 2
}

/** The volumes where the isotherm below the critical temperature has its minimum and maximum. */
export function spinodals(T: number): [number, number] {
  // dp/dv = 0 gives 4 T v³ = (3v − 1)²
  const f = (v: number) => 4 * T * v ** 3 - (3 * v - 1) ** 2
  return [bisect(f, 1 / 3 + 1e-9, 1), bisect(f, 1, 3 / T)]
}

export interface Saturation {
  p: number
  vf: number
  vg: number
}
const known = new Map<number, Saturation | null>()

/** Area under the isotherm from vf to vg. */
const area = (vf: number, vg: number, T: number) =>
  ((8 * T) / 3) * Math.log((3 * vg - 1) / (3 * vf - 1)) + 3 / vg - 3 / vf

/** Maxwell's equal-area saturation state at reduced temperature T, or null at and above the critical point. */
export function maxwell(T: number): Saturation | null {
  if (T >= 0.9999) return null
  const found = known.get(T)
  if (found !== undefined) return found
  const [a, b] = spinodals(T)
  const volumes = (p: number) => {
    const f = (v: number) => pVdw(v, T) - p
    return [bisect(f, 1 / 3 + 1e-9, a), bisect(f, b, (8 * T) / (3 * p) + 1)] as const
  }
  let low = Math.max(pVdw(a, T), 1e-9),
    high = pVdw(b, T)
  for (let i = 0; i < 60; i++) {
    const p = (low + high) / 2,
      [vf, vg] = volumes(p)
    // Too much area above the line: the line must go up
    if (area(vf, vg, T) - p * (vg - vf) > 0) low = p
    else high = p
  }
  const p = (low + high) / 2,
    [vf, vg] = volumes(p),
    sat = { p, vf, vg }
  known.set(T, sat)
  return sat
}

/** Pressure of the real fluid: the flat Maxwell line inside the dome, the equation outside it. */
export function pressure(v: number, T: number) {
  const sat = maxwell(T)
  return sat && v > sat.vf && v < sat.vg ? sat.p : pVdw(v, T)
}

/** Compressibility factor p v / (R T); 3/8 at the critical point. */
export const compressibility = (v: number, T: number) => (3 * pressure(v, T) * v) / (8 * T)
