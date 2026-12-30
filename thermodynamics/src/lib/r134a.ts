/** R-134a by a simple model, good to about 5 %: saturation pressure and enthalpy fits. */
const PTS: [number, number][] = [
  [247.0, 101.3],
  [273.15, 292.8],
  [313.15, 1017],
]
// ln p = a + b/T + c ln T through the three points
const fit = (() => {
  const M = PTS.map(([T, P]) => [1, 1 / T, Math.log(T), Math.log(P)])
  for (let i = 0; i < 3; i++) {
    const p = M[i][i]
    for (let j = i; j < 4; j++) M[i][j] /= p
    for (let k = 0; k < 3; k++)
      if (k !== i) {
        const f = M[k][i]
        for (let j = i; j < 4; j++) M[k][j] -= f * M[i][j]
      }
  }
  return [M[0][3], M[1][3], M[2][3]]
})()
/** Saturation pressure (kPa) at T (°C). */
export const pSat = (T: number) => Math.exp(fit[0] + fit[1] / (T + 273.15) + fit[2] * Math.log(T + 273.15))
export const hLiquid = (T: number) => 200 + 1.35 * T
export const hVapour = (T: number) => hLiquid(T) + 198.6 * ((101.06 - T) / 101.06) ** 0.39

/** The vapour-compression cycle between evaporating Te and condensing Tc (°C). */
export function refrigeration(Te: number, Tc: number, superheat: number, subcool: number, eta: number) {
  const Pe = pSat(Te),
    Pc = pSat(Tc)
  const h1 = hVapour(Te) + 0.85 * superheat
  const ideal = 0.72 * 0.85 * (Te + superheat + 273.15) * ((Pc / Pe) ** 0.0959 - 1)
  const h2 = h1 + ideal / eta,
    h3 = hLiquid(Tc) - 1.35 * subcool,
    h4 = h3
  const qL = h1 - h4,
    w = h2 - h1
  return {
    Pe,
    Pc,
    h1,
    h2,
    h3,
    h4,
    qL,
    w,
    qH: h2 - h3,
    COP: qL / w,
    carnot: (Te + 273.15) / (Tc - Te),
    x4: (h4 - hLiquid(Te)) / (hVapour(Te) - hLiquid(Te)),
  }
}
