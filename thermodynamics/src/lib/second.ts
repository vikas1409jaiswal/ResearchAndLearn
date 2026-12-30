/** Carnot cycle, heat transfer between bodies, and exergy. Temperatures in kelvin. */
const R = 0.287
const G = 1.4

export const carnotEfficiency = (Th: number, Tc: number) => 1 - Tc / Th

/** The four corners of a Carnot cycle of 1 kg of air: isothermal from v1 to r·v1 at Th, then adiabatic to Tc. */
export function carnotCycle(Th: number, Tc: number, v1: number, r: number) {
  const stretch = (Th / Tc) ** (1 / (G - 1))
  const at = (v: number, T: number) => ({ v, T, p: (R * T) / v })
  const corners = [at(v1, Th), at(v1 * r, Th), at(v1 * r * stretch, Tc), at(v1 * stretch, Tc)]
  const Qh = R * Th * Math.log(r),
    Qc = R * Tc * Math.log(r)
  return { corners, Qh, Qc, W: Qh - Qc }
}

/** Points [v, T] round the cycle: isotherm, adiabat, isotherm, adiabat. `n` points on each. */
export function carnotPath(Th: number, Tc: number, v1: number, r: number, n = 30): [number, number][] {
  const c = carnotCycle(Th, Tc, v1, r).corners
  return c.flatMap((from, side) => {
    const to = c[(side + 1) % 4]
    return Array.from({ length: n }, (_, i): [number, number] => {
      const v = from.v * (to.v / from.v) ** (i / n)
      // Even sides are isotherms; on the odd ones T v^(γ−1) is constant
      return [v, side % 2 === 0 ? from.T : from.T * (from.v / v) ** (G - 1)]
    })
  })
}

/** Two bodies of heat capacity CA and CB (kJ/K) left to come to one temperature. */
export function equalise(CA: number, TA: number, CB: number, TB: number) {
  const Tf = (CA * TA + CB * TB) / (CA + CB)
  const dSA = CA * Math.log(Tf / TA),
    dSB = CB * Math.log(Tf / TB)
  // With a reversible engine between them the total entropy stays
  const Trev = Math.exp((CA * Math.log(TA) + CB * Math.log(TB)) / (CA + CB))
  return { Tf, dSA, dSB, Sgen: dSA + dSB, Trev, Wrev: CA * (TA - Trev) + CB * (TB - Trev) }
}

/** Temperatures of the two bodies and the entropy generated at time t, for a conductance k (kW/K). */
export function approach(CA: number, TA: number, CB: number, TB: number, k: number, t: number) {
  const { Tf } = equalise(CA, TA, CB, TB)
  const tau = (CA * CB) / (k * (CA + CB))
  const a = Tf + (TA - Tf) * Math.exp(-t / tau),
    b = Tf + (TB - Tf) * Math.exp(-t / tau)
  return { TA: a, TB: b, Sgen: CA * Math.log(a / TA) + CB * Math.log(b / TB) }
}

/** Exergy of heat Q taken from a source at T, with the surroundings at T0. */
export const heatExergy = (Q: number, T: number, T0: number) => Q * (1 - T0 / T)

/** Specific flow exergy (kJ/kg) from the enthalpy and entropy of the state and of the dead state. */
export const flowExergy = (h: number, s: number, h0: number, s0: number, T0: number) => h - h0 - T0 * (s - s0)

/** Exergy of 1 kg of air at rest, at (p kPa, T), with the dead state (p0, T0). */
export function closedExergy(p: number, T: number, p0: number, T0: number) {
  const cv = R / (G - 1)
  const s = (cv + R) * Math.log(T / T0) - R * Math.log(p / p0)
  return cv * (T - T0) + p0 * ((R * T) / p - (R * T0) / p0) - T0 * s
}

/**
 * Where the exergy of a fuel goes in a simple steam plant. The fuel gives heat Q with the same exergy; it
 * becomes gas at Tf, passes to steam at a mean Th, drives turbines that reach a share `eta` of the reversible
 * work, and leaves in a condenser at Tc. The parts add up to Q.
 */
export function plant(Q: number, Tf: number, Th: number, Tc: number, T0: number, eta: number) {
  const reversible = Q * (1 - Tc / Th),
    work = eta * reversible
  return {
    combustion: (Q * T0) / Tf,
    transfer: Q * T0 * (1 / Th - 1 / Tf),
    turbine: (T0 / Tc) * (reversible - work),
    condenser: (Q - work) * (1 - T0 / Tc),
    work,
  }
}
