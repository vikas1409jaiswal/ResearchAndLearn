// Viscous flow (group C). SI units throughout.
import { bisect } from './bisect.ts'
import { cdiv, cmul, type Cx } from '@shared/numeric'
import { G } from './statics.ts'

export const RE_LAMINAR = 2300

/** Darcy friction factor: 64/Re below Re = 2300, else Colebrook–White by fixed-point iteration. */
export function friction(Re: number, rr: number): number {
  if (Re < RE_LAMINAR) return 64 / Re
  let f = 0.02
  for (let i = 0; i < 40; i++) f = 1 / (-2 * Math.log10(rr / 3.7 + 2.51 / (Re * Math.sqrt(f)))) ** 2
  return f
}

/** Velocity at radius share s = r/R divided by the mean speed: parabola, or the 1/7 power law. */
export const pipeProfile = (s: number, laminar: boolean) =>
  laminar ? 2 * (1 - s * s) : (60 / 49) * Math.max(0, 1 - Math.abs(s)) ** (1 / 7)

/** Explicit friction factor of Swamee and Jain. */
const swameeJain = (Re: number, rr: number) =>
  Re < RE_LAMINAR ? 64 / Math.max(Re, 1) : 0.25 / Math.log10(rr / 3.7 + 5.74 / Re ** 0.9) ** 2

/** Friction head of a pipe carrying Q of water (ν = 1e-6 m²/s). */
export function headLoss(Q: number, D: number, L: number, eps: number, nu = 1e-6) {
  const V = Q / ((Math.PI * D * D) / 4)
  return (swameeJain((V * D) / nu, eps / D) * (L / D) * (V * V)) / (2 * G)
}

/** The flow a pipe carries for a friction head h. */
export const flowFor = (h: number, D: number, L: number, eps: number) =>
  bisect((q) => headLoss(q, D, L, eps) >= h, 0, 2)

/** Two pipes side by side: the common head loss and each share of the total flow Q. */
export function parallel(Q: number, a: [number, number], b: [number, number], eps: number) {
  const carried = (h: number) => flowFor(h, a[0], a[1], eps) + flowFor(h, b[0], b[1], eps)
  const h = bisect((x) => carried(x) >= Q, 0, 1e6)
  return { h, Q1: flowFor(h, a[0], a[1], eps), Q2: flowFor(h, b[0], b[1], eps) }
}

/** Blasius: f''' + f f''/2 = 0 with f(0) = f'(0) = 0, f''(0) = 0.33206. f'(eta) at steps of 0.01. */
export const blasius = (() => {
  const h = 0.01,
    eta: number[] = [],
    fp: number[] = []
  let y = [0, 0, 0.33206]
  const F = (s: number[]) => [s[1], s[2], -0.5 * s[0] * s[2]]
  for (let i = 0; i <= 800; i++) {
    eta.push(i * h)
    fp.push(y[1])
    const k1 = F(y),
      k2 = F(y.map((v, j) => v + (h / 2) * k1[j])),
      k3 = F(y.map((v, j) => v + (h / 2) * k2[j])),
      k4 = F(y.map((v, j) => v + h * k3[j]))
    y = y.map((v, j) => v + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]))
  }
  return { eta, fp }
})()

export const RE_TRANSITION = 5e5

/** Flat plate at distance x from the leading edge: thickness, and u/U at height y. */
export function boundaryLayer(U: number, nu: number) {
  const laminar = (x: number) => (U * x) / nu < RE_TRANSITION
  const delta = (x: number) =>
    x <= 0 ? 0 : laminar(x) ? (4.91 * x) / Math.sqrt((U * x) / nu) : (0.37 * x) / ((U * x) / nu) ** 0.2
  const profile = (share: number, lam: boolean) => {
    if (share >= 1) return 1
    return lam ? blasius.fp[Math.round(share * 491)] : Math.max(0, share) ** (1 / 7)
  }
  return { laminar, delta, profile, xcr: (RE_TRANSITION * nu) / U }
}

/** Mean skin-friction coefficient of one side of a plate with length Reynolds number ReL. */
export const plateCf = (ReL: number) =>
  ReL < RE_TRANSITION ? 1.328 / Math.sqrt(ReL) : 0.074 / ReL ** 0.2 - 1742 / ReL

/** Law of the wall: speed over the friction speed at the wall distance y+. */
export const wallLaw = (yPlus: number) => (yPlus < 10.8 ? yPlus : Math.log(yPlus) / 0.41 + 5)

/**
 * A velocity fluctuation made of a few travelling waves, each with its amplitude vector at right angles to
 * its wave vector, so that the field has no divergence. It has zero mean and each component is of size `size`.
 */
export function fluctuation(x: number, y: number, z: number, t: number, U: number, size: number) {
  const modes = [
    { k: [2.1, 1.3, 0.7], a: [0.6, -1.0, 0.057], w: 0.3 },
    { k: [-1.2, 2.9, 1.9], a: [0.9, 0.75, -0.576], w: 2.1 },
    { k: [3.7, -0.8, 2.3], a: [0.2, 1.0, 0.026], w: 4.4 },
    { k: [0.9, 4.1, -3.1], a: [-0.8, 0.5, 0.429], w: 5.2 },
  ]
  const sum = [0, 0, 0]
  for (const { k, a, w } of modes) {
    // The pattern is carried along by the mean flow
    const s = Math.sin(k[0] * (x - U * t) + k[1] * y + k[2] * z + w)
    for (let i = 0; i < 3; i++) sum[i] += a[i] * s
  }
  return sum.map((c) => c * size * 0.9) as [number, number, number]
}

/** Prandtl's mixing-length stress near a wall. */
export const mixingStress = (rho: number, y: number, dudy: number, kappa = 0.41) =>
  rho * (kappa * y) ** 2 * Math.abs(dudy) * dudy

const cliftGauvin = (Re: number) => (24 / Re) * (1 + 0.15 * Re ** 0.687) + 0.42 / (1 + 42500 / Re ** 1.16)

/**
 * Drag coefficient of a smooth sphere: Clift–Gauvin up to Re = 2.5×10⁵, then straight lines in log Re
 * through typical measured points of the drag crisis (0.1 at 4×10⁵, 0.18 at 10⁶).
 */
export function sphereCd(Re: number) {
  const R = Math.max(Re, 1e-12)
  if (R <= 2.5e5) return cliftGauvin(R)
  const between = (a: number, b: number, from: number, to: number) =>
    from + ((to - from) * Math.log(R / a)) / Math.log(b / a)
  if (R <= 4e5) return between(2.5e5, 4e5, cliftGauvin(2.5e5), 0.1)
  return R < 1e6 ? between(4e5, 1e6, 0.1, 0.18) : 0.18
}

/** Terminal speed of a sphere of diameter d and density rs falling in a fluid of density rho. */
export function terminal(d: number, rs: number, rho: number, nu: number) {
  const net = (v: number) =>
    ((rs - rho) * Math.PI * d ** 3 * G) / 6 -
    0.5 * rho * sphereCd((v * d) / nu) * ((Math.PI * d * d) / 4) * v * v
  if (net(1e-9) <= 0) return 0
  let lo = 1e-9,
    hi = 1000
  for (let i = 0; i < 80; i++) {
    const m = Math.sqrt(lo * hi)
    if (net(m) > 0) lo = m
    else hi = m
  }
  return lo
}

/** Stokes flow past a sphere of radius a in a stream U along x: velocity in the x–r meridian plane. */
export function stokesSphere(x: number, r: number, a: number, U: number): [number, number] {
  const d = Math.hypot(x, r)
  if (d <= a) return [0, 0]
  const c = x / d,
    s = r / d,
    k = a / d
  const ur = U * c * (1 - 1.5 * k + 0.5 * k ** 3),
    ut = -U * s * (1 - 0.75 * k - 0.25 * k ** 3)
  return [ur * c - ut * s, ur * s + ut * c]
}

const sqrtc = (a: Cx): Cx => {
  const r = Math.hypot(...a),
    th = Math.atan2(a[1], a[0])
  return [Math.sqrt(r) * Math.cos(th / 2), Math.sqrt(r) * Math.sin(th / 2)]
}

/**
 * Joukowski airfoil: a circle with centre (−ex, ey) through z = 1, mapped by ζ = z + 1/z, in a unit stream at
 * angle alpha with the circulation of the Kutta condition.
 */
export function joukowski(alphaDeg: number, ex: number, ey: number) {
  const al = (alphaDeg * Math.PI) / 180,
    zc: Cx = [-ex, ey],
    R = Math.hypot(1 + ex, ey),
    beta = Math.atan2(ey, 1 + ex)
  const Gamma = 4 * Math.PI * R * Math.sin(al + beta) // clockwise circulation
  const dwdz = (z: Cx): Cx => {
    const d: Cx = [z[0] - zc[0], z[1] - zc[1]],
      d2 = cmul(d, d)
    const t1: Cx = [Math.cos(-al), Math.sin(-al)],
      t2 = cdiv([R * R * Math.cos(al), R * R * Math.sin(al)], d2),
      t3 = cdiv([0, Gamma / (2 * Math.PI)], d)
    return [t1[0] - t2[0] + t3[0], t1[1] - t2[1] + t3[1]]
  }
  const zeta = (z: Cx): Cx => {
    const i = cdiv([1, 0], z)
    return [z[0] + i[0], z[1] + i[1]]
  }
  const inv = (s: Cx): Cx => {
    // the outer root of z² − ζz + 1 = 0
    const q = sqrtc([s[0] * s[0] - s[1] * s[1] - 4, 2 * s[0] * s[1]]),
      a: Cx = [(s[0] + q[0]) / 2, (s[1] + q[1]) / 2],
      b: Cx = [(s[0] - q[0]) / 2, (s[1] - q[1]) / 2]
    return Math.hypot(a[0] - zc[0], a[1] - zc[1]) > Math.hypot(b[0] - zc[0], b[1] - zc[1]) ? a : b
  }
  const slope = (z: Cx) => {
    const i = cdiv([1, 0], cmul(z, z))
    return [1 - i[0], -i[1]] as Cx
  }
  const vel = (s: Cx): Cx => {
    const z = inv(s),
      c = cdiv(dwdz(z), slope(z))
    return [c[0], -c[1]]
  }
  const surf = Array.from({ length: 241 }, (_, i) => {
    const th = (i / 240) * 2 * Math.PI,
      z: Cx = [zc[0] + R * Math.cos(th), zc[1] + R * Math.sin(th)]
    return { th, z, s: zeta(z) }
  })
  const cp = surf.map((p) => {
    const V = Math.hypot(...dwdz(p.z)) / Math.max(Math.hypot(...slope(p.z)), 1e-6)
    return 1 - V * V
  })
  const xs = surf.map((p) => p.s[0]),
    chord = Math.max(...xs) - Math.min(...xs)
  return { vel, inv, zc, R, beta, Gamma, surf, cp, chord, CL: (2 * Gamma) / chord }
}

/** A wing of aspect ratio AR with elliptic loading, made of sections with lift coefficient cl2d. */
export function wing(cl2d: number, AR: number) {
  const CL = (cl2d * AR) / (AR + 2)
  return { CL, CDi: (CL * CL) / (Math.PI * AR), downwash: CL / (Math.PI * AR) }
}
