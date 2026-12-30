// Particle dynamics: flight with wind and drag, motion along a space curve, a bead on a surface, impact of
// spheres and orbits under an inverse-square force.
import { rk4 } from '@shared/numeric'
import { add, length, scale, sub, unit, type Vec3 } from '@shared/three/math/vec'
import { cross, dot } from './statics.ts'

/** Height of the envelope of all drag-free trajectories of speed v, at horizontal distance x. */
export const envelope = (x: number, v: number, g: number): number =>
  (v * v) / (2 * g) - (g * x * x) / (2 * v * v)

/** Drag-free range on level ground. */
export const range = (v: number, angle: number, g: number): number => (v * v * Math.sin(2 * angle)) / g

export interface Sample {
  t: number
  p: Vec3
  v: Vec3
}

/**
 * Flight from height h0 until the ground is reached, with quadratic drag k|u|u per unit mass, where u is the
 * velocity relative to the wind.
 */
export function flight(velocity: Vec3, k: number, wind: Vec3, g: number, h0 = 0, dt = 0.02): Sample[] {
  const f = (_: number, s: number[]) => {
    const u = sub([s[3], s[4], s[5]], wind)
    const d = k * length(u)
    return [s[3], s[4], s[5], -d * u[0], -d * u[1], -g - d * u[2]]
  }
  let s = [0, 0, h0, ...velocity]
  const sample = (t: number, x: number[]): Sample => ({ t, p: [x[0], x[1], x[2]], v: [x[3], x[4], x[5]] })
  const out = [sample(0, s)]
  for (let i = 1; i <= 5000; i++) {
    const next = rk4(f, (i - 1) * dt, s, dt)
    if (next[2] < 0 && next[5] < 0) {
      // The last step is cut where the height reaches zero
      const part = s[2] / (s[2] - next[2])
      out.push(
        sample(
          (i - 1 + part) * dt,
          s.map((x, j) => x + (next[j] - x) * part),
        ),
      )
      break
    }
    s = next
    out.push(sample(i * dt, s))
  }
  return out
}

/** Unit tangent, normal and binormal, curvature, and the parts of the acceleration, from r' and r''. */
export function frenet(v: Vec3, a: Vec3) {
  const speed = length(v)
  const T = scale(v, 1 / speed)
  const at = dot(a, T)
  const normal = sub(a, scale(T, at))
  const an = length(normal)
  const N: Vec3 = an < 1e-12 ? [0, 0, 0] : scale(normal, 1 / an)
  return { speed, T, N, B: cross(T, N), at, an, curvature: an / (speed * speed) }
}

/** A helix on an elliptic cylinder, traced at a steady parameter rate w. */
export function curve(a: number, b: number, c: number, w: number, t: number) {
  const q = w * t
  const p: Vec3 = [a * Math.cos(q), b * Math.sin(q), c * q]
  const v: Vec3 = [-a * w * Math.sin(q), b * w * Math.cos(q), c * w]
  const acc: Vec3 = [-a * w * w * Math.cos(q), -b * w * w * Math.sin(q), 0]
  return { p, v, a: acc }
}

/** Height of the frictionless surface the bead slides on: two valleys at x = ±1.5. */
export const well = (x: number, y: number, depth: number): number =>
  depth * ((x / 1.5) ** 2 - 1) ** 2 + 0.8 * y * y

const slope = (x: number, y: number, depth: number): [number, number] => [
  ((4 * depth * x) / 2.25) * ((x / 1.5) ** 2 - 1),
  1.6 * y,
]

/** State of a bead set moving at speed u along the surface, towards +x. */
export function beadStart(x: number, y: number, u: number, depth: number): number[] {
  const [hx] = slope(x, y, depth)
  return [x, y, u / Math.hypot(1, hx), 0]
}

/** Half-widths of the region a bead of this energy per unit mass can reach: there g·well is at most the energy. */
export const beadReach = (energy: number, depth: number, g: number): [number, number] => [
  1.5 * Math.sqrt(1 + Math.sqrt(energy / (g * depth))),
  Math.sqrt(energy / (0.8 * g)),
]

/** One step of a bead on z = well(x, y): state [x, y, vx, vy], per unit mass. */
export function beadStep(s: number[], depth: number, g: number, h: number): number[] {
  return rk4(
    (_, [x, y, vx, vy]) => {
      const [hx, hy] = slope(x, y, depth)
      const hxx = ((4 * depth) / 2.25) * (3 * (x / 1.5) ** 2 - 1),
        hyy = 1.6
      // (I + ∇h ∇hᵀ) a = −∇h (g + vᵀ H v)
      const k = (g + hxx * vx * vx + hyy * vy * vy) / (1 + hx * hx + hy * hy)
      return [vx, vy, -hx * k, -hy * k]
    },
    0,
    s,
    h,
  )
}

export function beadEnergy([x, y, vx, vy]: number[], depth: number, g: number) {
  const [hx, hy] = slope(x, y, depth)
  const kinetic = (vx * vx + vy * vy + (hx * vx + hy * vy) ** 2) / 2
  const potential = g * well(x, y, depth)
  return { kinetic, potential, total: kinetic + potential }
}

/** Velocities after smooth impact of two spheres; n points from the centre of the first to that of the second. */
export function impact(m1: number, m2: number, v1: Vec3, v2: Vec3, n: Vec3, e: number): [Vec3, Vec3] {
  const line = unit(n)
  const approach = dot(sub(v1, v2), line)
  if (approach <= 0) return [v1, v2]
  const impulse = ((1 + e) * approach * m1 * m2) / (m1 + m2)
  return [add(v1, scale(line, -impulse / m1)), add(v2, scale(line, impulse / m2))]
}

/** E with E − e sin E = M, by Newton's method. */
export function eccentricAnomaly(M: number, e: number): number {
  let E = e < 0.8 ? M : Math.PI
  for (let i = 0; i < 40; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E))
  return E
}

/** Position and velocity on an ellipse with focus at the origin, semi-major axis a, time t after pericentre. */
export function orbit(a: number, e: number, mu: number, t: number) {
  const n = Math.sqrt(mu / a ** 3)
  const turns = (n * t) / (2 * Math.PI)
  const E = eccentricAnomaly(2 * Math.PI * (turns - Math.floor(turns)), e)
  const b = a * Math.sqrt(1 - e * e)
  const rate = n / (1 - e * Math.cos(E))
  const p: Vec3 = [a * (Math.cos(E) - e), b * Math.sin(E), 0]
  const v: Vec3 = [-a * Math.sin(E) * rate, b * Math.cos(E) * rate, 0]
  return { p, v, period: (2 * Math.PI) / n }
}
