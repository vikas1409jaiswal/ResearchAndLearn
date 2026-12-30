/** u(s, v) of air as an ideal gas, about the state (300 K, 100 kPa), and the Clapeyron equation. */
const R = 0.287
const CV = R / 0.4
export const V0 = (R * 300) / 100

/** T (K), p (kPa) and u (kJ/kg) from the entropy above the reference and the volume. */
export function fromSV(s: number, v: number) {
  const T = 300 * Math.exp(s / CV) * (v / V0) ** -0.4
  return { T, p: (R * T) / v, u: CV * T }
}

/** (∂T/∂v)_s and −(∂p/∂s)_v by central differences: the Maxwell relation says they are equal. */
export function maxwellPair(s: number, v: number) {
  const d = 1e-5
  return {
    dTdv: (fromSV(s, v + d).T - fromSV(s, v - d).T) / (2 * d),
    minusDpds: -(fromSV(s + d, v).p - fromSV(s - d, v).p) / (2 * d),
  }
}

/** dp/dT (kPa/K) of a saturation line from the latent heat (kJ/kg), T (K) and volume change (m³/kg). */
export const clapeyron = (hfg: number, T: number, vfg: number) => hfg / (T * vfg)
