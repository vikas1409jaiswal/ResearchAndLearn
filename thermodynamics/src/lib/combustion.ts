/** Complete combustion of a fuel CaHb with air: products, air–fuel ratio, adiabatic flame temperature. */

// cp(T) = a + bT + cT² + dT³ in kJ/(kmol K)
const CP = {
  CO2: [22.26, 5.981e-2, -3.501e-5, 7.469e-9],
  H2O: [32.24, 0.1923e-2, 1.055e-5, -3.595e-9],
  N2: [28.9, -0.1571e-2, 0.8081e-5, -2.873e-9],
  O2: [25.48, 1.52e-2, -0.7155e-5, 1.312e-9],
} as const
export type Product = keyof typeof CP

/** Sensible enthalpy of a gas at T (K) above 298 K, kJ/kmol. */
export function sensible(k: Product, T: number) {
  const [a, b, c, d] = CP[k]
  const f = (t: number) => a * t + (b * t * t) / 2 + (c * t ** 3) / 3 + (d * t ** 4) / 4
  return f(T) - f(298)
}

export const FUELS = {
  CH4: { a: 1, b: 4, M: 16.04, LHV: 802300 },
  C3H8: { a: 3, b: 8, M: 44.1, LHV: 2043000 },
  C8H18: { a: 8, b: 18, M: 114.2, LHV: 5116000 },
  H2: { a: 0, b: 2, M: 2.016, LHV: 241800 },
} as const
export type Fuel = keyof typeof FUELS

/** One kmol of fuel burnt at equivalence ratio phi ≤ 1 with air preheated to T0. */
export function burn(fuel: Fuel, phi: number, T0: number) {
  const { a, b, M, LHV } = FUELS[fuel],
    oxygen = a + b / 4,
    o2 = oxygen / phi,
    n2 = 3.76 * o2
  const products: Record<Product, number> = { CO2: a, H2O: b / 2, N2: n2, O2: o2 - oxygen }
  const preheat = o2 * sensible('O2', T0) + n2 * sensible('N2', T0)
  const taken = (T: number) =>
    (Object.keys(products) as Product[]).reduce((s, k) => s + products[k] * sensible(k, T), 0)
  let lo = 298,
    hi = 5000
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2
    if (taken(m) < LHV + preheat) lo = m
    else hi = m
  }
  return {
    Tad: (lo + hi) / 2,
    products,
    moles: Object.values(products).reduce((s, x) => s + x, 0),
    afr: (o2 * 4.76 * 28.97) / M,
  }
}
