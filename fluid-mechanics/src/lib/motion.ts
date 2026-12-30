// Equations of motion (group B). SI units throughout.
import { G, WATER } from './statics.ts'

/**
 * A small element in the plane flow u = e·x + a·y, v = b·x − e·y (incompressible). a = ∂u/∂y, b = ∂v/∂x.
 * `vorticity` is ∂v/∂x − ∂u/∂y and `shear` the rate of shear strain (∂u/∂y + ∂v/∂x)/2. `move` carries a
 * point for a time t, exactly: L² = k·I, so exp(Lt) has a closed form.
 */
export function element(e: number, a: number, b: number) {
  const k = e * e + a * b,
    r = Math.sqrt(Math.abs(k))
  const move = (x: number, y: number, t: number): [number, number] => {
    const c = k > 0 ? Math.cosh(r * t) : Math.cos(r * t)
    const s = r < 1e-12 ? t : (k > 0 ? Math.sinh(r * t) : Math.sin(r * t)) / r
    return [c * x + s * (e * x + a * y), c * y + s * (b * x - e * y)]
  }
  return { vorticity: b - a, shear: (a + b) / 2, stretch: e, move }
}

/** Velocity of potential flow past a cylinder of radius R with clockwise circulation gamma. */
export function cylinderFlow(U: number, R: number, gamma: number) {
  return (x: number, y: number): [number, number] => {
    const r2 = x * x + y * y
    return [
      U * (1 - (R * R * (x * x - y * y)) / (r2 * r2)) + ((gamma / (2 * Math.PI)) * y) / r2,
      (-U * 2 * R * R * x * y) / (r2 * r2) - ((gamma / (2 * Math.PI)) * x) / r2,
    ]
  }
}

/**
 * The transport theorem in a duct of area A with uniform speed U and the property b = 1 + s·x + r·t per unit
 * volume. The system coincides with the control volume 0 ≤ x ≤ L at t = 0.
 */
export function transport(U: number, s: number, r: number, A = 1, L = 1) {
  return {
    b: (x: number, t: number) => 1 + s * x + r * t,
    system: (t: number) => A * L * (1 + s * (L / 2 + U * t) + r * t),
    control: (t: number) => A * L * (1 + (s * L) / 2 + r * t),
    storage: r * A * L,
    netOut: U * A * s * L,
    rate: A * L * (r + s * U),
  }
}

export function venturi(D1: number, D2: number, Q: number, rho = WATER) {
  const v1 = Q / ((Math.PI * D1 * D1) / 4),
    v2 = Q / ((Math.PI * D2 * D2) / 4)
  return { v1, v2, dp: 0.5 * rho * (v2 * v2 - v1 * v1) }
}

/** Jet from a tank: the free surface is at height H and the orifice at y. */
export const torricelli = (H: number, y: number) => ({
  v: Math.sqrt(2 * G * Math.max(H - y, 0)),
  range: 2 * Math.sqrt(Math.max((H - y) * y, 0)),
})

/** A wheel of buckets moving at u, struck by a jet of speed V and diameter d that each bucket turns by theta. */
export function pelton(V: number, d: number, thetaDeg: number, u: number, rho = WATER) {
  const Q = ((Math.PI * d * d) / 4) * V
  const F = rho * Q * (V - u) * (1 - Math.cos((thetaDeg * Math.PI) / 180))
  const power = F * u
  return { Q, F, power, eta: power / (0.5 * rho * Q * V * V) }
}

/** Plane Couette–Poiseuille flow with G = −dp/dx. q is the flow per unit width. */
export function couettePoiseuille(h: number, U: number, grad: number, mu: number) {
  return {
    u: (y: number) => (U * y) / h + (grad / (2 * mu)) * y * (h - y),
    tau: (y: number) => mu * (U / h + (grad / (2 * mu)) * (h - 2 * y)),
    q: (U * h) / 2 + (grad * h ** 3) / (12 * mu),
  }
}

/** Fully developed laminar flow in a pipe of radius R with G = −dp/dx. */
export function poiseuille(R: number, grad: number, mu: number) {
  const Q = (Math.PI * grad * R ** 4) / (8 * mu)
  return {
    u: (r: number) => (grad / (4 * mu)) * (R * R - r * r),
    umax: (grad * R * R) / (4 * mu),
    mean: (grad * R * R) / (8 * mu),
    Q,
    wall: (grad * R) / 2,
  }
}

/** Complementary error function (Chebyshev fit, relative error below 1.2e-7). */
export function erfc(x: number): number {
  const z = Math.abs(x),
    t = 1 / (1 + 0.5 * z)
  const c = [
    -1.26551223, 1.00002368, 0.37409196, 0.09678418, -0.18628806, 0.27886807, -1.13520398, 1.48851587,
    -0.82215223, 0.17087277,
  ]
  const poly = c.reduceRight((sum, k) => sum * t + k, 0)
  const y = t * Math.exp(-z * z + poly)
  return x >= 0 ? y : 2 - y
}

/** Stokes' first problem: a plate under still fluid starts moving at U. */
export const stokesFirst = (y: number, t: number, nu: number, U: number) =>
  t > 0 ? U * erfc(y / (2 * Math.sqrt(nu * t))) : y > 0 ? 0 : U

/** Stress on the faces of an element of a Newtonian incompressible fluid with velocity gradient du_i/dx_j. */
export function stress(p: number, mu: number, grad: number[][]) {
  return grad.map((row, i) => row.map((g, j) => (i === j ? -p : 0) + mu * (g + grad[j][i])))
}

/** Force per area on a face with outward normal n. */
export const traction = (sigma: number[][], n: number[]) =>
  sigma.map((row) => row.reduce((sum, s, j) => sum + s * n[j], 0))

/** Front stagnation point of a uniform stream U plus a source m at x = −a, with or without a sink at +a. */
export const stagnationX = (U: number, m: number, a: number, sink: boolean) =>
  sink ? -a * Math.sqrt(1 + m / (Math.PI * U * a)) : -a - m / (2 * Math.PI * U)

/** Model speeds for a length scale lam, with nuRatio = model viscosity over prototype viscosity. */
export const modelSpeeds = (Vp: number, lam: number, nuRatio: number) => ({
  froude: Vp * Math.sqrt(lam),
  reynolds: (Vp * nuRatio) / lam,
})
