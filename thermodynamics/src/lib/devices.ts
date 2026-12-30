/** Steady-flow devices and the filling of a tank, for air with constant specific heats. */
export const CP = 1.005
export const CV = 0.718
export const RAIR = CP - CV

/** Exit speed (m/s) of an adiabatic nozzle: h1 + V1²/2 = h2 + V2²/2. */
export const nozzleSpeed = (V1: number, T1: number, T2: number) =>
  Math.sqrt(Math.max(V1 * V1 + 2000 * CP * (T1 - T2), 0))

/** Power (kW) of an adiabatic turbine, or less the heat lost. */
export const turbinePower = (m: number, T1: number, T2: number, Qout = 0) => m * CP * (T1 - T2) - Qout

/** Outlet temperature (K) of an adiabatic mixer of two streams of one gas. */
export const mixedT = (m1: number, T1: number, m2: number, T2: number) => (m1 * T1 + m2 * T2) / (m1 + m2)

/** Entropy generated (kW/K) by mixing two streams of one gas at one pressure. */
export const mixingEntropy = (m1: number, T1: number, m2: number, T2: number) => {
  const T = mixedT(m1, T1, m2, T2)
  return CP * (m1 * Math.log(T / T1) + m2 * Math.log(T / T2))
}

/** Entropy generated per kg (kJ/(kg K)) by a throttle of an ideal gas from p1 to p2: the temperature stays. */
export const throttleEntropy = (p1: number, p2: number) => -RAIR * Math.log(p2 / p1)

/**
 * Temperature (K) in a rigid tank after an adiabatic fill from p1 to p2 through a line at Tin:
 * m2 u2 − m1 u1 = (m2 − m1) h_in.
 */
export const filledT = (p1: number, p2: number, T1: number, Tin: number) =>
  p2 / (p1 / T1 + (CV * (p2 - p1)) / (CP * Tin))

/** Mass (kg) of gas in a tank of volume V (m³) at p (MPa) and T (K). */
export const tankMass = (p: number, V: number, T: number) => (p * 1000 * V) / (RAIR * T)

/** The tank after m kg in all, from m1 kg at T1: temperature (K) with no heat lost. */
export const fillingT = (m: number, m1: number, T1: number, Tin: number) =>
  (m1 * T1 + (m - m1) * (CP / CV) * Tin) / m
