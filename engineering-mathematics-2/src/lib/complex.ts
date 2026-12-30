// The functions the complex-analysis labs draw.
import { cabs, cadd, cdiv, cmul, csub, type Cx } from '@shared/numeric'

/** As cdiv, but a zero divisor gives Infinity, so that a lab can see a pole. */
export const quotient = (a: Cx, b: Cx): Cx => (b[0] === 0 && b[1] === 0 ? [Infinity, 0] : cdiv(a, b))

export const exp = (z: Cx): Cx => [Math.exp(z[0]) * Math.cos(z[1]), Math.exp(z[0]) * Math.sin(z[1])]
export const sin = (z: Cx): Cx => [Math.sin(z[0]) * Math.cosh(z[1]), Math.cos(z[0]) * Math.sinh(z[1])]

export type Fn = 'square' | 'inverse' | 'exp' | 'sin' | 'rational' | 'conjugate'

export const FUNCTIONS: Record<Fn, (z: Cx) => Cx> = {
  square: (z) => cmul(z, z),
  inverse: (z) => quotient([1, 0], z),
  exp,
  sin,
  rational: (z) => quotient(csub(cmul(z, z), [1, 0]), cadd(cmul(z, z), [1, 0])),
  // Not analytic anywhere: the comparison for the Cauchy–Riemann equations
  conjugate: (z) => [z[0], -z[1]],
}

/** The two Cauchy–Riemann differences u_x − v_y and u_y + v_x, by central differences. */
export function cauchyRiemann(f: (z: Cx) => Cx, [x, y]: Cx, h = 1e-5): Cx {
  const dx = csub(f([x + h, y]), f([x - h, y]))
  const dy = csub(f([x, y + h]), f([x, y - h]))
  return [(dx[0] - dy[1]) / (2 * h), (dy[0] + dx[1]) / (2 * h)]
}

export type Integrand = 'one-pole' | 'two-poles' | 'double-pole' | 'entire'

export interface Poles {
  f: (z: Cx) => Cx
  poles: { at: Cx; residue: Cx }[]
}

export const INTEGRANDS: Record<Integrand, Poles> = {
  // 1/z
  'one-pole': { f: (z) => quotient([1, 0], z), poles: [{ at: [0, 0], residue: [1, 0] }] },
  // 1/(z² + 1): residues 1/(2i) and −1/(2i)
  'two-poles': {
    f: (z) => quotient([1, 0], cadd(cmul(z, z), [1, 0])),
    poles: [
      { at: [0, 1], residue: [0, -0.5] },
      { at: [0, -1], residue: [0, 0.5] },
    ],
  },
  // e^z / z²: residue 1, the derivative of e^z at 0
  'double-pole': { f: (z) => quotient(exp(z), cmul(z, z)), poles: [{ at: [0, 0], residue: [1, 0] }] },
  // z²: no poles
  entire: { f: (z) => cmul(z, z), poles: [] },
}

/** ∮ f dz once anticlockwise round a circle, by the trapezoidal rule. */
export function circleIntegral(f: (z: Cx) => Cx, centre: Cx, r: number, n = 2000): Cx {
  let sum: Cx = [0, 0]
  for (let k = 0; k < n; k++) {
    const t = (2 * Math.PI * k) / n
    const e: Cx = [Math.cos(t), Math.sin(t)]
    const dz = cmul([0, (r * 2 * Math.PI) / n], e)
    sum = cadd(sum, cmul(f([centre[0] + r * e[0], centre[1] + r * e[1]]), dz))
  }
  return sum
}

/** Points enough for circleIntegral: its error falls like exp(−n · gap / r), gap the distance to a pole. */
export function samples({ poles }: Poles, centre: Cx, r: number): number {
  const gap = Math.min(Infinity, ...poles.map((p) => Math.abs(cabs(csub(p.at, centre)) - r)))
  return Math.min(200000, Math.max(2000, Math.ceil((40 * r) / gap)))
}

/** 2πi times the sum of the residues inside the circle; undefined when a pole is on it. */
export function byResidues({ poles }: Poles, centre: Cx, r: number): Cx | undefined {
  let sum: Cx = [0, 0]
  for (const p of poles) {
    const gap = cabs(csub(p.at, centre)) - r
    if (Math.abs(gap) < 1e-9) return undefined
    if (gap < 0) sum = cadd(sum, p.residue)
  }
  return cmul([0, 2 * Math.PI], sum)
}

/** The point of the unit sphere above z: the line from the north pole (0, 0, 1) through z meets it there. */
export function toSphere([x, y]: Cx): [number, number, number] {
  const s = x * x + y * y
  return [(2 * x) / (s + 1), (2 * y) / (s + 1), (s - 1) / (s + 1)]
}

/** (a z + b) / (c z + d), for ad − bc ≠ 0 */
export const mobius = (a: Cx, b: Cx, c: Cx, d: Cx, z: Cx): Cx =>
  quotient(cadd(cmul(a, z), b), cadd(cmul(c, z), d))
