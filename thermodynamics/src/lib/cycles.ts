/** Air-standard cycles with constant specific heats. State 1 is 100 kPa and 300 K; volumes are multiples of v1. */
const G = 1.4
const CP = 1.005
const CV = CP / G

export type Cycle = 'otto' | 'diesel' | 'brayton'
export interface AirState {
  /** v / v1 */
  v: number
  /** kPa */
  p: number
  /** K */
  T: number
}

export const ottoEfficiency = (r: number) => 1 - r ** (1 - G)
export const dieselEfficiency = (r: number, cut: number) =>
  1 - (cut ** G - 1) / (G * (cut - 1) * r ** (G - 1))
export const braytonEfficiency = (rp: number) => 1 - rp ** ((1 - G) / G)

const at = (v: number, p: number): AirState => ({ v, p, T: (300 * p * v) / 100 })

/**
 * The four corners and the heats per kg. `ratio` is the compression ratio (the pressure ratio for Brayton),
 * `top` the peak temperature in K, or for Diesel the cut-off ratio.
 */
export function airCycle(kind: Cycle, ratio: number, top: number) {
  const one = at(1, 100)
  const two = kind === 'brayton' ? at(ratio ** (-1 / G), 100 * ratio) : at(1 / ratio, 100 * ratio ** G)
  const three =
    kind === 'otto'
      ? at(two.v, (two.p * top) / two.T)
      : at(kind === 'diesel' ? two.v * top : (two.v * top) / two.T, two.p)
  const four =
    kind === 'brayton'
      ? at(three.v * (three.p / one.p) ** (1 / G), one.p)
      : at(one.v, three.p * (three.v / one.v) ** G)
  const qin = kind === 'otto' ? CV * (three.T - two.T) : CP * (three.T - two.T)
  const qout = kind === 'brayton' ? CP * (four.T - one.T) : CV * (four.T - one.T)
  return { corners: [one, two, three, four], qin, qout, w: qin - qout, eta: 1 - qout / qin }
}

/** Points round the cycle, `n` on each of the four sides. */
export function airPath(kind: Cycle, ratio: number, top: number, n = 30): AirState[] {
  const c = airCycle(kind, ratio, top).corners
  return c.flatMap((from, side) => {
    const to = c[(side + 1) % 4]
    return Array.from({ length: n }, (_, i): AirState => {
      const f = i / n
      // Sides 1 and 3 are adiabats
      if (side === 0 || side === 2) {
        const v = from.v * (to.v / from.v) ** f
        return at(v, from.p * (from.v / v) ** G)
      }
      return at(from.v + (to.v - from.v) * f, from.p + (to.p - from.p) * f)
    })
  })
}
