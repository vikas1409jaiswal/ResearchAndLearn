// Rigid bodies and systems: slider–crank, rolling, one-degree-of-freedom vibration, turning frames,
// free rotation and two pendulums.
import { rk4 } from '@shared/numeric'
import { add, length, scale, type Vec3 } from '@shared/three/math/vec'
import { cross, dot } from './statics.ts'

/** Slider–crank at crank angle th, turning steadily at w rad/s: positions, velocities and rod spin. */
export function crankSlider(r: number, l: number, w: number, th: number) {
  const x = (q: number) => r * Math.cos(q) + Math.sqrt(l * l - (r * Math.sin(q)) ** 2)
  const h = 1e-4
  const pin: [number, number] = [r * Math.cos(th), r * Math.sin(th)]
  const root = Math.sqrt(l * l - pin[1] ** 2)
  const dx = -r * Math.sin(th) - (r * r * Math.sin(th) * Math.cos(th)) / root
  const ddx = (x(th + h) - 2 * x(th) + x(th - h)) / (h * h)
  const vPin: [number, number] = [-w * pin[1], w * pin[0]]
  const v = dx * w
  return {
    x: x(th),
    v,
    a: ddx * w * w,
    pin,
    vPin,
    /** Velocity of the slider relative to the crank pin */
    vRel: [v - vPin[0], -vPin[1]] as [number, number],
    /** Angular velocity of the rod, counter-clockwise positive */
    rodSpin: (-w * pin[0]) / root,
  }
}

/** A round body of radius of gyration k on a slope th; shape = k²/r². */
export function roll(shape: number, mu: number, th: number, g: number) {
  const muNeeded = (shape / (1 + shape)) * Math.tan(th)
  const slips = muNeeded > mu + 1e-12
  const a = slips ? g * (Math.sin(th) - mu * Math.cos(th)) : (g * Math.sin(th)) / (1 + shape)
  // α r, which equals a only while the body rolls
  const spin = slips ? (mu * g * Math.cos(th)) / shape : a
  return { a, spin, slips, muNeeded }
}

/** Amplitude of steady forced vibration over the static deflection, at frequency ratio r. */
export const magnification = (r: number, z: number): number => 1 / Math.hypot(1 - r * r, 2 * z * r)

/** x(t)/x0 of m x'' + c x' + k x = 0 released from rest. */
export function freeResponse(t: number, wn: number, z: number): number {
  if (Math.abs(z - 1) < 1e-9) return (1 + wn * t) * Math.exp(-wn * t)
  if (z < 1) {
    const wd = wn * Math.sqrt(1 - z * z)
    return Math.exp(-z * wn * t) * (Math.cos(wd * t) + ((z * wn) / wd) * Math.sin(wd * t))
  }
  const s = Math.sqrt(z * z - 1),
    a = -wn * (z - s),
    b = -wn * (z + s)
  return (a * Math.exp(b * t) - b * Math.exp(a * t)) / (a - b)
}

/** Where a point of the ground frame is seen by an observer turned through the angle q about z. */
export const seenFrom = ([x, y, z]: Vec3, q: number): Vec3 => [
  x * Math.cos(q) + y * Math.sin(q),
  -x * Math.sin(q) + y * Math.cos(q),
  z,
]

/**
 * The bob of a Foucault pendulum, released from rest (relative to the floor) at (A, 0): small swings of
 * natural frequency w0 where the ground turns at `spin` about the vertical.
 */
export function foucault(t: number, A: number, w0: number, spin: number): [number, number] {
  const w = Math.hypot(w0, spin)
  const re = A * Math.cos(w * t),
    im = ((A * spin) / w) * Math.sin(w * t)
  const c = Math.cos(spin * t),
    s = Math.sin(spin * t)
  return [re * c + im * s, im * c - re * s]
}

/** Principal moments of a uniform box of mass m and sides a, b, c. */
export const boxInertia = (m: number, [a, b, c]: Vec3): Vec3 => [
  (m * (b * b + c * c)) / 12,
  (m * (a * a + c * c)) / 12,
  (m * (a * a + b * b)) / 12,
]

/** One step of torque-free rotation: state [w1, w2, w3, q0, q1, q2, q3], body axes and attitude quaternion. */
export function eulerStep(s: number[], [A, B, C]: Vec3, h: number): number[] {
  const next = rk4(
    (_, [p, q, r, a, b, c, d]) => [
      ((B - C) * q * r) / A,
      ((C - A) * r * p) / B,
      ((A - B) * p * q) / C,
      (-b * p - c * q - d * r) / 2,
      (a * p + c * r - d * q) / 2,
      (a * q - b * r + d * p) / 2,
      (a * r + b * q - c * p) / 2,
    ],
    0,
    s,
    h,
  )
  const size = Math.hypot(next[3], next[4], next[5], next[6])
  return next.map((v, i) => (i < 3 ? v : v / size))
}

/** Kinetic energy and size of the angular momentum in free rotation. */
export function spinInvariants([p, q, r]: number[], [A, B, C]: Vec3) {
  return { energy: (A * p * p + B * q * q + C * r * r) / 2, momentum: Math.hypot(A * p, B * q, C * r) }
}

/** One step of a double pendulum of equal masses and lengths l: state [th1, th2, w1, w2]. */
export function doubleStep(s: number[], l: number, g: number, h: number): number[] {
  return rk4(
    (_, [a, b, u, v]) => {
      // [2, cos d; cos d, 1] [u', v'] = right-hand side
      const c = Math.cos(a - b),
        d = Math.sin(a - b)
      const f = -v * v * d - ((2 * g) / l) * Math.sin(a),
        k = u * u * d - (g / l) * Math.sin(b)
      const det = 2 - c * c
      return [u, v, (f - c * k) / det, (2 * k - c * f) / det]
    },
    0,
    s,
    h,
  )
}

/** Energy of the double pendulum, per unit mass. */
export const doubleEnergy = ([a, b, u, v]: number[], l: number, g: number): number =>
  l * l * (u * u + (v * v) / 2 + u * v * Math.cos(a - b)) - g * l * (2 * Math.cos(a) + Math.cos(b))

/** One step of a spherical pendulum of length l: state [x, y, z, vx, vy, vz] from the pivot. */
export function sphericalStep(s: number[], l: number, g: number, h: number): number[] {
  const next = rk4(
    (_, [x, y, z, u, v, w]) => {
      // The rod pulls along itself with what keeps the length fixed
      const k = (u * u + v * v + w * w - g * z) / (l * l)
      return [u, v, w, -x * k, -y * k, -g - z * k]
    },
    0,
    s,
    h,
  )
  // Remove the drift of the constraint
  const p: Vec3 = [next[0], next[1], next[2]]
  const fit = l / length(p)
  const e: Vec3 = [p[0] / l, p[1] / l, p[2] / l]
  const vel: Vec3 = [next[3], next[4], next[5]]
  const radial = dot(vel, e) * fit
  return [...p.map((x) => x * fit), ...vel.map((v, i) => v - radial * e[i])]
}

/** A vector of the body frame seen from the ground, for the attitude quaternion [w, x, y, z]. */
export function rotate(v: Vec3, [a, b, c, d]: number[]): Vec3 {
  const q: Vec3 = [b, c, d]
  const inner = add(cross(q, v), scale(v, a))
  return add(v, scale(cross(q, inner), 2))
}
