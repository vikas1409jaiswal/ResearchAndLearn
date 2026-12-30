/** Adiabatic turbines and compressors of air with constant specific heats. Temperatures in kelvin. */
const CP = 1.005
const R = 0.287
/** (γ − 1) / γ with γ = 1.4 */
const K = 0.4 / 1.4

export const isentropicT = (T1: number, ratio: number) => T1 * ratio ** K

/** Exit state, work per kg (positive in both) and entropy generated, for a pressure ratio rp > 1. */
export function machine(turbine: boolean, T1: number, rp: number, eta: number) {
  const T2s = isentropicT(T1, turbine ? 1 / rp : rp)
  const ideal = CP * Math.abs(T2s - T1),
    work = turbine ? eta * ideal : ideal / eta
  const T2 = turbine ? T1 - work / CP : T1 + work / CP
  return { T2s, T2, work, ideal, sgen: CP * Math.log(T2 / T2s) }
}

/** Entropy of air relative to (T = 250 K, p = 1), for pressures as multiples of the lowest one. */
export const entropy = (T: number, p: number) => CP * Math.log(T / 250) - R * Math.log(p)
