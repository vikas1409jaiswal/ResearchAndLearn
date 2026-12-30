/** N₂O₄ ⇌ 2 NO₂ as ideal gases. Pressures in atm, standard state 1 atm. */
const RU = 8.314e-3
export const DH = 57.2
/** Equilibrium constant from van’t Hoff with ΔH° constant and Kp(298.15 K) = 0.148. */
export const Kp = (T: number) => 0.148 * Math.exp((-DH / RU) * (1 / T - 1 / 298.15))
/** Degree of dissociation at equilibrium: Kp = 4 α² P / (1 − α²). */
export function alpha(T: number, P: number) {
  const K = Kp(T)
  return Math.sqrt(K / (K + 4 * P))
}
/** G/RT of the mixture from 1 mol of N₂O₄ after a share `a` of it has split, less that of pure N₂O₄ at 1 atm. */
export function gibbs(a: number, T: number, P: number) {
  const term = (n: number, y: number) => (n > 0 ? n * Math.log(y * P) : 0)
  return -a * Math.log(Kp(T)) + term(1 - a, (1 - a) / (1 + a)) + term(2 * a, (2 * a) / (1 + a))
}
export const moleFractionNO2 = (a: number) => (2 * a) / (1 + a)
