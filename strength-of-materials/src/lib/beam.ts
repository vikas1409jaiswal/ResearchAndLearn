// A straight beam of constant EI with a point load P at distance a from the left end and a uniform load w.
// Units: m, kN, kN/m, kN·m², deflection in m. Loads act downwards; sagging moment and upward deflection are
// positive.

export interface Beam {
  /** Simply supported at both ends, or a cantilever fixed at the left */
  support: 'ss' | 'cant'
  P: number
  a: number
  w: number
  L: number
  EI: number
}

export function solveBeam({ support, P, a, w, L, EI }: Beam) {
  const at = Math.min(a, L)
  /** Upward reaction and moment at the left end */
  const RA = support === 'ss' ? (P * (L - at) + (w * L * L) / 2) / L : P + w * L
  const MA = support === 'cant' ? -(P * at + (w * L * L) / 2) : 0
  const past = (x: number) => Math.max(x - at, 0)

  const shear = (x: number) => RA - w * x - (x > at ? P : 0)
  const moment = (x: number) => MA + RA * x - (w * x * x) / 2 - P * past(x)

  // EI·y is the moment integrated twice (Macaulay). A cantilever has no slope or deflection at the wall; a
  // simply supported beam has no deflection at either end, which fixes the constant c.
  const twice = (x: number) =>
    (MA * x * x) / 2 + (RA * x ** 3) / 6 - (w * x ** 4) / 24 - (P * past(x) ** 3) / 6
  const c = support === 'ss' ? -twice(L) / L : 0
  const deflection = (x: number) => (twice(x) + c * x) / EI

  return { RA, MA, shear, moment, deflection }
}

/**
 * A cantilever with a simple prop at distance s from the wall. The prop force R (upwards) is found by
 * superposition: it takes back the deflection the loads would cause there.
 */
export function proppedCantilever(beam: Omit<Beam, 'support'>, s: number) {
  const free = solveBeam({ ...beam, support: 'cant' })
  const at = Math.min(s, beam.L)
  const R = (-free.deflection(at) * 3 * beam.EI) / at ** 3
  const lift = (x: number) => (R * (x <= at ? x * x * (3 * at - x) : at * at * (3 * x - at))) / (6 * beam.EI)
  return {
    R,
    RA: free.RA - R,
    MA: free.MA + R * at,
    shear: (x: number) => free.shear(x) - (x < at ? R : 0),
    moment: (x: number) => free.moment(x) + R * Math.max(at - x, 0),
    deflection: (x: number) => free.deflection(x) + lift(x),
  }
}
