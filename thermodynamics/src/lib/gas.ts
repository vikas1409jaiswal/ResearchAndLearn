/** Closed-system processes of an ideal gas with constant specific heats, along p vⁿ = constant. */
export interface Gas {
  /** kJ/(kg K) */
  R: number
  /** cp / cv */
  g: number
}
export const AIR: Gas = { R: 0.287, g: 1.4 }
export const cvOf = (gas: Gas) => gas.R / (gas.g - 1)
export const cpOf = (gas: Gas) => (gas.g * gas.R) / (gas.g - 1)

export interface Point {
  /** kPa */
  p: number
  /** m³ */
  V: number
  /** K */
  T: number
}

/** Pressure on the path p Vⁿ = constant through state 1. */
export const pAt = (one: Point, n: number, V: number) => one.p * (one.V / V) ** n

/** Boundary work (kJ) of a reversible process with p Vⁿ = constant from V1 to V2. */
export function boundaryWork(one: Point, n: number, V2: number): number {
  if (Math.abs(n - 1) < 1e-9) return one.p * one.V * Math.log(V2 / one.V)
  return (one.p * one.V - pAt(one, n, V2) * V2) / (n - 1)
}

/**
 * State 2, work and heat of m kg of gas taken from state 1 to the volume V2 with index n. With `n = Infinity`
 * the volume is fixed and `end` is the final pressure.
 */
export function process(gas: Gas, m: number, one: Point, n: number, end: number) {
  const V = n === Infinity ? one.V : end
  const p = n === Infinity ? end : pAt(one, n, V)
  const two: Point = { p, V, T: (p * V) / (m * gas.R) }
  const W = n === Infinity ? 0 : boundaryWork(one, n, V)
  const dU = m * cvOf(gas) * (two.T - one.T)
  return { two, W, dU, Q: dU + W }
}

/** Specific heat of a polytropic process: q = cn ΔT. Zero on the adiabat. */
export const polytropicHeat = (gas: Gas, n: number) => (cvOf(gas) * (n - gas.g)) / (n - 1)
