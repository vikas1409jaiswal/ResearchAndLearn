/** Robotics math. World is right-handed, Z up. Matrices are row-major 4x4 stored as number[16]. Angles in radians. */
export type Mat4 = number[]
export type Vec3 = [number, number, number]
export type Axis = 'x' | 'y' | 'z'

export const D2R = Math.PI / 180
export const R2D = 180 / Math.PI

export const I = (): Mat4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]

export function mul(A: Mat4, B: Mat4): Mat4 {
  const C = new Array<number>(16).fill(0)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += A[i * 4 + k] * B[k * 4 + j]
      C[i * 4 + j] = s
    }
  return C
}
export const mulN = (...Ms: Mat4[]): Mat4 => Ms.reduce(mul)

/** Rot(axis, t) — pure rotation operator. */
export function rot(ax: Axis, t: number): Mat4 {
  const c = Math.cos(t),
    s = Math.sin(t)
  if (ax === 'x') return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, 0, 0, 1]
  if (ax === 'y') return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1]
  return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
}
/** Trans(x,y,z) */
export const trans = (x: number, y: number, z: number): Mat4 => [
  1,
  0,
  0,
  x,
  0,
  1,
  0,
  y,
  0,
  0,
  1,
  z,
  0,
  0,
  0,
  1,
]
export const transAx = (ax: Axis, d: number): Mat4 =>
  ax === 'x' ? trans(d, 0, 0) : ax === 'y' ? trans(0, d, 0) : trans(0, 0, d)

/** Inverse of a rigid transform: [Rᵀ | -Rᵀp]. */
export function inv(A: Mat4): Mat4 {
  const r = [A[0], A[4], A[8], A[1], A[5], A[9], A[2], A[6], A[10]]
  const p = [A[3], A[7], A[11]]
  const t = [0, 1, 2].map((i) => -(r[i * 3] * p[0] + r[i * 3 + 1] * p[1] + r[i * 3 + 2] * p[2]))
  return [r[0], r[1], r[2], t[0], r[3], r[4], r[5], t[1], r[6], r[7], r[8], t[2], 0, 0, 0, 1]
}
export const pt = (A: Mat4, p: Vec3): Vec3 => [
  A[0] * p[0] + A[1] * p[1] + A[2] * p[2] + A[3],
  A[4] * p[0] + A[5] * p[1] + A[6] * p[2] + A[7],
  A[8] * p[0] + A[9] * p[1] + A[10] * p[2] + A[11],
]
export const pos = (A: Mat4): Vec3 => [A[3], A[7], A[11]]
export const col = (A: Mat4, j: number): Vec3 => [A[j], A[4 + j], A[8 + j]]

/** Standard DH: ^{i-1}_i T = Rot(z,θ) Trans(z,d) Rot(x,α) Trans(x,a). */
export const dh = (th: number, d: number, a: number, al: number): Mat4 =>
  mulN(rot('z', th), transAx('z', d), rot('x', al), transAx('x', a))

/** Roll-pitch-yaw (fixed axes), as in the notes: Rot(z,ψ) Rot(y,β) Rot(x,α). */
export const rpy = (al: number, be: number, ps: number): Mat4 =>
  mulN(rot('z', ps), rot('y', be), rot('x', al))

/** Extract (α, β, ψ) from a rotation matrix (valid when cos β ≠ 0). */
export function rpyFrom(T: Mat4): { al: number; be: number; ps: number; lock: boolean } {
  const be = Math.atan2(-T[8], Math.hypot(T[0], T[4]))
  return { be, ps: Math.atan2(T[4], T[0]), al: Math.atan2(T[9], T[10]), lock: Math.abs(Math.cos(be)) < 1e-3 }
}

/* ------------ formatting ------------ */
export const num = (v: number, d = 2): string => {
  const s = parseFloat(v.toFixed(d))
  return (Object.is(s, -0) ? 0 : s).toString()
}
export const matTex = (rows: (number | string)[][], d = 2): string =>
  `\\begin{bmatrix}${rows.map((r) => r.map((v) => (typeof v === 'number' ? num(v, d) : v)).join(' & ')).join(' \\\\ ')}\\end{bmatrix}`
/** 4x4 with the partition lines used in the notes. */
export const T4tex = (A: Mat4, d = 2): string => {
  const f = (v: number) => num(v, d)
  const rows = [0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => f(A[i * 4 + j])).join(' & '))
  return `\\left[\\begin{array}{ccc|c}${rows.join(' \\\\ ')} \\\\ \\hline 0 & 0 & 0 & 1\\end{array}\\right]`
}
export const R3tex = (A: Mat4, d = 2): string =>
  matTex(
    [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[i * 4 + j])),
    d,
  )
export const vecTex = (v: number[], d = 2): string =>
  matTex(
    v.map((x) => [x]),
    d,
  )

/* ------------ DH arm kinematics ------------ */
export interface JointRow {
  t: 'R' | 'P'
  th: number // constant θ (P joints), rad
  d: number // constant d (R joints)
  a: number
  al: number // rad
  off?: number // offset added to the joint variable
  lo: number // slider range (deg for R, m for P)
  hi: number
}
export function dhMat(row: JointRow, q: number): Mat4 {
  const off = row.off ?? 0
  return row.t === 'P' ? dh(row.th, q + off, row.a, row.al) : dh(q + off, row.d, row.a, row.al)
}
/** [T0, T01, T02, …, T0n] */
export function fkChain(rows: JointRow[], q: number[], base: Mat4 = I()): Mat4[] {
  const Ts = [base]
  rows.forEach((r, i) => Ts.push(mul(Ts[i], dhMat(r, q[i] ?? 0))))
  return Ts
}
/** Slider values (deg for R, m for P) → internal (rad / m). */
export const qFromUI = (rows: JointRow[], u: number[]): number[] =>
  u.map((v, i) => (rows[i].t === 'R' ? v * D2R : v))
