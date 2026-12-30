import { Psat, TCRIT, Tsat, hf, hg, liquid, steamT, vapour } from './steam.ts'

export interface State {
  T: number
  /** m³/kg */
  v: number
  /** Mass fraction of vapour; 0 for liquid, 1 for vapour */
  x: number
  phase: 'compressed liquid' | 'saturated mixture' | 'superheated vapour'
}

/** Specific volumes of saturated liquid and vapour from the steam tables above 350 °C, m³/kg. */
const DOME_TOP = [
  [350, 0.00174, 0.008802],
  [360, 0.001895, 0.006949],
  [370, 0.002217, 0.004954],
  [TCRIT, 0.003106, 0.003106],
]
export function saturatedVolumes(T: number): [number, number] {
  if (T <= 350) return [liquid(Psat(T), T).v, vapour(Psat(T), T).v]
  const i = Math.max(
    1,
    DOME_TOP.findIndex((row) => row[0] >= Math.min(T, TCRIT)),
  )
  const [a, b] = [DOME_TOP[i - 1], DOME_TOP[i]]
  const f = Math.min(1, (T - a[0]) / (b[0] - a[0]))
  return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
}

/** Water at pressure p (MPa, below 16.5) with enthalpy h (kJ/kg). */
export function waterState(p: number, h: number): State {
  const Ts = Tsat(p),
    low = hf(Ts),
    high = hg(Ts),
    [vf, vg] = saturatedVolumes(Ts)
  if (h < low) {
    // Liquid: find the temperature with this enthalpy
    let a = 0.01,
      b = Ts
    for (let i = 0; i < 30; i++) {
      const mid = (a + b) / 2
      if (liquid(p, mid).h < h) a = mid
      else b = mid
    }
    const T = (a + b) / 2
    return { T, v: liquid(p, T).v, x: 0, phase: 'compressed liquid' }
  }
  if (h > high) {
    const T = steamT(p, 'h', h)
    return { T, v: vapour(p, T).v, x: 1, phase: 'superheated vapour' }
  }
  const x = (h - low) / (high - low)
  return { T: Ts, v: vf + x * (vg - vf), x, phase: 'saturated mixture' }
}

/** Lever rule: the mass fraction of vapour in a mixture of specific volume v. */
export const quality = (v: number, vf: number, vg: number) => (v - vf) / (vg - vf)

/** Gibbs phase rule: independent intensive variables of C components in P phases with R reactions. */
export const phaseRule = (C: number, P: number, R = 0) => C - R - P + 2

/** Range of pressure (MPa) drawn on the p–v–T surface. */
export const P_LOW = 0.01
export const P_HIGH = 16

/**
 * One isotherm of the p–v–T surface as `3n` points [v, p], in order of rising volume: liquid, two-phase line,
 * vapour. Above the critical temperature it is all one gas, drawn down the whole pressure range.
 */
export function isotherm(T: number, n = 16): [number, number][] {
  const along = (a: number, b: number, k: number, count: number) => a * (b / a) ** (k / (count - 1))
  if (T >= TCRIT)
    return Array.from({ length: 3 * n }, (_, k) => {
      const p = along(P_HIGH, P_LOW, k, 3 * n)
      return [vapour(p, T).v, p]
    })
  const ps = Psat(T),
    [vf, vg] = saturatedVolumes(T),
    top = Math.max(P_HIGH, ps),
    low = Math.min(P_LOW, ps)
  const points: [number, number][] = []
  for (let k = 0; k < n; k++) {
    const p = along(top, ps, k, n)
    points.push([k === n - 1 || T > 350 ? vf : liquid(p, T).v, p])
  }
  for (let k = 0; k < n; k++) points.push([along(vf, vg, k, n), ps])
  for (let k = 0; k < n; k++) {
    const p = along(ps, low, k, n)
    // Region 2 does not hold near the critical point: there the branch starts from the table value
    points.push([k === 0 ? vg : T > 350 ? (vg * ps) / p : vapour(p, T).v, p])
  }
  return points
}
