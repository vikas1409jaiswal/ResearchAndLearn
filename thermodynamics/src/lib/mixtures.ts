/** Ideal-gas mixtures of two gases. */
export const RU = 8.314

export interface Species {
  n: string
  /** kg/kmol */
  M: number
  /** kJ/(kg K) */
  cp: number
}
export const SPECIES = {
  O2: { n: 'O₂', M: 32, cp: 0.918 },
  N2: { n: 'N₂', M: 28.01, cp: 1.039 },
  CO2: { n: 'CO₂', M: 44.01, cp: 0.846 },
  H2: { n: 'H₂', M: 2.016, cp: 14.3 },
  He: { n: 'He', M: 4.003, cp: 5.19 },
} as const satisfies Record<string, Species>

/** Entropy of mixing per mole of mixture (J/(mol K)) for two different gases. */
export const mixingEntropy = (y: number) =>
  y <= 0 || y >= 1 ? 0 : -RU * (y * Math.log(y) + (1 - y) * Math.log(1 - y))

/** Molar mass, gas constant and cp of a mixture with mole fraction y of A. */
export function mixture(A: Species, B: Species, y: number) {
  const M = y * A.M + (1 - y) * B.M,
    w = (y * A.M) / M
  return { M, R: RU / M, cp: w * A.cp + (1 - w) * B.cp, massFraction: w }
}

/** Where a particle moving freely between walls at 0 and L is after moving `distance` from x0. */
export function bounce(x0: number, distance: number, L: number) {
  const m = (((x0 + distance) % (2 * L)) + 2 * L) % (2 * L)
  return m <= L ? m : 2 * L - m
}
