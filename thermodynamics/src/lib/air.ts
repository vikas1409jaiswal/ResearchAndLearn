/** Moist air at total pressure p, as a mixture of ideal gases. Temperatures in °C, pressures in kPa. */
import { Psat, Tsat } from './steam.ts'

export const PATM = 101.325
/** Saturation pressure of water (kPa). */
export const saturation = (T: number) => Psat(T) * 1000
/** Humidity ratio (kg water per kg dry air). */
export function humidity(T: number, phi: number, p = PATM) {
  const pv = Math.min(phi * saturation(T), p * 0.99)
  return (0.622 * pv) / (p - pv)
}
/** Enthalpy per kg of dry air (kJ/kg). */
export const enthalpy = (T: number, w: number) => 1.006 * T + w * (2501 + 1.86 * T)
export const dewPoint = (T: number, phi: number) => Tsat((phi * saturation(T)) / 1000)

/** Temperature of adiabatic saturation: h + (ws − w) hf = h_s, with hf = 4.19 T. */
export function wetBulb(T: number, phi: number) {
  const w = humidity(T, phi)
  let lo = -30,
    hi = T
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2,
      ws = humidity(m, 1)
    if (enthalpy(m, ws) - (ws - w) * 4.19 * m > enthalpy(T, w)) hi = m
    else lo = m
  }
  return (lo + hi) / 2
}

/** Cooling on a coil whose outlet temperature is Tc: condensate and heat removed per kg of dry air. */
export function coil(T: number, phi: number, Tc: number) {
  const w = humidity(T, phi),
    out = Math.min(w, humidity(Tc, 1)),
    condensate = w - out
  return { out, condensate, q: enthalpy(T, w) - enthalpy(Tc, out) - condensate * 4.19 * Tc }
}
