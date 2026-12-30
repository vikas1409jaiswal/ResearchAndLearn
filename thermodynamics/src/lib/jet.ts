/** Ideal turbojet with constant specific heats. SI units, temperatures in kelvin. */
const CP = 1005
const G = 1.4
const K = (G - 1) / G
const QHV = 43e6

export interface Station {
  name: string
  /** Stagnation temperature (K) and pressure (kPa); static at the exit */
  T: number
  p: number
}

/** `ok` is false when the turbine or the nozzle cannot do its work. */
export function turbojet(M0: number, rc: number, T4: number, T0 = 216.65, p0 = 22.6) {
  const V0 = M0 * Math.sqrt((G - 1) * CP * T0)
  const T02 = T0 * (1 + ((G - 1) / 2) * M0 * M0),
    T03 = T02 * rc ** K,
    T05 = T4 - (T03 - T02)
  const p02 = p0 * (T02 / T0) ** (1 / K),
    p03 = p02 * rc
  const p05 = T05 > 0 ? p03 * (T05 / T4) ** (1 / K) : 0
  const Ve2 = p05 > p0 ? 2 * CP * T05 * (1 - (p0 / p05) ** K) : 0
  const ok = Ve2 > 0 && T4 > T03
  const Ve = Math.sqrt(Ve2),
    F = Ve - V0,
    f = (CP * (T4 - T03)) / QHV
  const stations: Station[] = [
    { name: 'ambient', T: T0, p: p0 },
    { name: '2 compressor face', T: T02, p: p02 },
    { name: '3 combustor inlet', T: T03, p: p03 },
    { name: '4 turbine inlet', T: T4, p: p03 },
    { name: '5 turbine exit', T: T05, p: p05 },
    { name: '9 nozzle exit', T: ok ? T05 - Ve2 / (2 * CP) : T05, p: p0 },
  ]
  return {
    ok,
    V0,
    Ve,
    F,
    f,
    stations,
    /** kg of fuel per newton of thrust per hour */
    tsfc: ok && F > 0 ? (f / F) * 3600 : NaN,
    etaP: ok ? (2 * V0) / (Ve + V0) : NaN,
    etaO: ok ? (F * V0) / (f * QHV) : NaN,
  }
}
