import type { Mat4, Vec3 } from './math'

/** Unit quaternion [w, x, y, z]. */
export type Quat = [number, number, number, number]

export const qFromAxisAngle = (n: Vec3, th: number): Quat => {
  const l = Math.hypot(...n) || 1,
    s = Math.sin(th / 2) / l
  return [Math.cos(th / 2), n[0] * s, n[1] * s, n[2] * s]
}
export const qMul = (a: Quat, b: Quat): Quat => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
  a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
]
/** Quaternion → 4×4 rotation (row-major). */
export function qToMat(q: Quat): Mat4 {
  const [w, x, y, z] = q
  return [
    1 - 2 * (y * y + z * z),
    2 * (x * y - w * z),
    2 * (x * z + w * y),
    0,
    2 * (x * y + w * z),
    1 - 2 * (x * x + z * z),
    2 * (y * z - w * x),
    0,
    2 * (x * z - w * y),
    2 * (y * z + w * x),
    1 - 2 * (x * x + y * y),
    0,
    0,
    0,
    0,
    1,
  ]
}
/** Rotation matrix → quaternion with w ≥ 0. */
export function matToQ(m: Mat4): Quat {
  const r = (i: number, j: number) => m[i * 4 + j],
    tr = r(0, 0) + r(1, 1) + r(2, 2)
  let q: Quat
  if (tr > 0) {
    const s = Math.sqrt(tr + 1) * 2
    q = [s / 4, (r(2, 1) - r(1, 2)) / s, (r(0, 2) - r(2, 0)) / s, (r(1, 0) - r(0, 1)) / s]
  } else if (r(0, 0) > r(1, 1) && r(0, 0) > r(2, 2)) {
    const s = Math.sqrt(1 + r(0, 0) - r(1, 1) - r(2, 2)) * 2
    q = [(r(2, 1) - r(1, 2)) / s, s / 4, (r(0, 1) + r(1, 0)) / s, (r(0, 2) + r(2, 0)) / s]
  } else if (r(1, 1) > r(2, 2)) {
    const s = Math.sqrt(1 + r(1, 1) - r(0, 0) - r(2, 2)) * 2
    q = [(r(0, 2) - r(2, 0)) / s, (r(0, 1) + r(1, 0)) / s, s / 4, (r(1, 2) + r(2, 1)) / s]
  } else {
    const s = Math.sqrt(1 + r(2, 2) - r(0, 0) - r(1, 1)) * 2
    q = [(r(1, 0) - r(0, 1)) / s, (r(0, 2) + r(2, 0)) / s, (r(1, 2) + r(2, 1)) / s, s / 4]
  }
  return q[0] < 0 ? [-q[0], -q[1], -q[2], -q[3]] : q
}
/** Spherical linear interpolation (shortest path). */
export function slerp(a: Quat, b: Quat, t: number): Quat {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
  const bb: Quat = d < 0 ? [-b[0], -b[1], -b[2], -b[3]] : b
  d = Math.abs(d)
  if (d > 0.9995) {
    const q = a.map((x, i) => x + t * (bb[i] - x)) as Quat
    const l = Math.hypot(...q)
    return q.map((x) => x / l) as Quat
  }
  const om = Math.acos(d),
    s = Math.sin(om),
    k0 = Math.sin((1 - t) * om) / s,
    k1 = Math.sin(t * om) / s
  return a.map((x, i) => k0 * x + k1 * bb[i]) as Quat
}
/** Axis and angle of a unit quaternion (angle in 0..π). */
export function qToAxisAngle(q: Quat): { n: Vec3; th: number } {
  const th = 2 * Math.acos(Math.min(1, Math.max(-1, q[0]))),
    s = Math.sqrt(1 - q[0] * q[0])
  return { th, n: s < 1e-6 ? [0, 0, 1] : [q[1] / s, q[2] / s, q[3] / s] }
}
