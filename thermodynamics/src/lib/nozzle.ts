/** One-dimensional flow of a perfect gas through a converging–diverging nozzle. */
export const areaRatio = (M: number, g: number) =>
  (1 / M) * ((2 / (g + 1)) * (1 + ((g - 1) / 2) * M * M)) ** ((g + 1) / (2 * (g - 1)))
/** p / p0 of isentropic flow. */
export const pressureRatio = (M: number, g: number) => (1 + ((g - 1) / 2) * M * M) ** (-g / (g - 1))

/** Root of f between a and b, where f changes sign. */
function bisect(f: (x: number) => number, a: number, b: number) {
  const low = f(a) < 0
  for (let i = 0; i < 60; i++) {
    const mid = (a + b) / 2
    if (f(mid) < 0 === low) a = mid
    else b = mid
  }
  return (a + b) / 2
}

/** Mach number at A/A* on the subsonic or the supersonic branch. */
export const machFromArea = (ar: number, g: number, supersonic: boolean) =>
  ar <= 1 ? 1 : bisect((M) => areaRatio(M, g) - ar, supersonic ? 1 : 1e-4, supersonic ? 30 : 1)

/** Normal shock at upstream Mach number M: Mach number behind it and the ratio of stagnation pressures. */
export function shock(M: number, g: number) {
  const M2 = Math.sqrt((1 + ((g - 1) / 2) * M * M) / (g * M * M - (g - 1) / 2))
  const p = 1 + ((2 * g) / (g + 1)) * (M * M - 1)
  return { M2, p0: (p * pressureRatio(M, g)) / pressureRatio(M2, g) }
}

/** Where the throat is, as a fraction of the length, and the area ratio of the inlet. */
export const THROAT = 0.35
export const INLET = 2.5
/** A / A_throat along the nozzle, for the exit area ratio `ar`. */
export const area = (x: number, ar: number) =>
  x < THROAT ? 1 + (INLET - 1) * (1 - x / THROAT) ** 2 : 1 + (ar - 1) * ((x - THROAT) / (1 - THROAT)) ** 2

export type Regime =
  'subsonic' | 'shock in the nozzle' | 'shock outside (over-expanded)' | 'design' | 'under-expanded'

/** The flow for exit area ratio `ar` and back pressure pb/p0 of at most 1. */
export function nozzle(ar: number, pb: number, g: number) {
  const Msub = machFromArea(ar, g, false),
    Msup = machFromArea(ar, g, true)
  /** Highest back pressure that chokes, design pressure, and shock standing at the exit */
  const pa = pressureRatio(Msub, g),
    pc = pressureRatio(Msup, g),
    pExit = pc * (1 + ((2 * g) / (g + 1)) * (Msup * Msup - 1))
  let regime: Regime,
    exit = Msup,
    pe = pc,
    shockAt: number | null = null,
    behind = 1
  if (pb >= pa) {
    regime = 'subsonic'
    exit = Math.sqrt((2 / (g - 1)) * (Math.min(pb, 1) ** (-(g - 1) / g) - 1))
    pe = pb
  } else if (pb > pExit) {
    regime = 'shock in the nozzle'
    // Mass is the same on both sides: p_e A_e / (p0 A*) = (p/p0)(A/A*) of the subsonic flow behind
    exit = bisect((M) => pressureRatio(M, g) * areaRatio(M, g) - pb * ar, 1e-4, 1)
    pe = pb
    behind = areaRatio(exit, g) / ar // second sonic area over the throat area is 1/behind
    const M1 = bisect((M) => shock(M, g).p0 - behind, 1, Msup + 1e-9)
    shockAt = bisect((x) => area(x, ar) - areaRatio(M1, g), THROAT, 1)
  } else
    regime =
      Math.abs(pb - pc) <= 0.005 ? 'design' : pb > pc ? 'shock outside (over-expanded)' : 'under-expanded'
  const choked = regime !== 'subsonic'
  /** Mass flow as a share of the choked value */
  const flow = choked ? 1 : exit === 0 ? 0 : ar / areaRatio(exit, g)

  /** Mach number and p/p0 at a place in the nozzle. */
  const at = (x: number) => {
    const a = area(x, ar)
    if (!choked) {
      if (flow === 0) return { M: 0, p: 1 }
      const M = machFromArea(a / flow, g, false)
      return { M, p: pressureRatio(M, g) }
    }
    if (shockAt !== null && x > shockAt) {
      const M = machFromArea(a * behind, g, false)
      return { M, p: behind * pressureRatio(M, g) }
    }
    const M = machFromArea(a, g, x > THROAT)
    return { M, p: pressureRatio(M, g) }
  }
  return { pa, pc, pExit, regime, exit, pe, shockAt, flow, choked, at }
}

/** Mass flow (kg/s) of a choked throat of area A (m²) from stagnation p0 (Pa), T0 (K). */
export const chokedFlow = (A: number, p0: number, T0: number, g = 1.4, R = 287) =>
  A * p0 * Math.sqrt(g / (R * T0)) * (2 / (g + 1)) ** ((g + 1) / (2 * (g - 1)))
