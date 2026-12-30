/** y' = -a y + b cos(w t), y(0) = y0, solved exactly; and Picard's iterates for y' = y. */
export interface Linear {
  a: number
  b: number
  w: number
}

export const slope = ({ a, b, w }: Linear, t: number, y: number): number => -a * y + b * Math.cos(w * t)

export function exact({ a, b, w }: Linear, y0: number, t: number): number {
  const d = a * a + w * w
  // Without damping and without oscillation the forcing is a constant
  if (d < 1e-12) return y0 + b * t
  const steady = (s: number) => (b * (a * Math.cos(w * s) + w * Math.sin(w * s))) / d
  return steady(t) + (y0 - steady(0)) * Math.exp(-a * t)
}

/** The n-th Picard iterate for y' = y, y(0) = 1: the Taylor polynomial of e^t. */
export function picard(n: number, t: number): number {
  let sum = 1,
    term = 1
  for (let k = 1; k <= n; k++) {
    term *= t / k
    sum += term
  }
  return sum
}
