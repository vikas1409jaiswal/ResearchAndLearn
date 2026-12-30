// Statics: force systems, cables, a plate, a space truss, friction, belts and composite bodies.
import { add, length, scale, sub, unit, type Vec3 } from '@shared/three/math/vec'

export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

/** x of the square system A x = b by elimination with row exchanges; undefined when A is singular. */
export function solve(A: number[][], b: number[]): number[] | undefined {
  const M = A.map((row, i) => [...row, b[i]])
  const n = b.length
  for (let c = 0; c < n; c++) {
    let pivot = c
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[pivot][c])) pivot = r
    if (Math.abs(M[pivot][c]) < 1e-10) return undefined
    ;[M[c], M[pivot]] = [M[pivot], M[c]]
    for (let r = c + 1; r < n; r++) {
      const k = M[r][c] / M[c][c]
      for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]
    }
  }
  const x = Array.from({ length: n }, () => 0)
  for (let r = n - 1; r >= 0; r--)
    x[r] = (M[r][n] - x.reduce((sum, v, j) => (j > r ? sum + M[r][j] * v : sum), 0)) / M[r][r]
  return x
}

export interface Load {
  at: Vec3
  force: Vec3
}

/** The wrench equal to a set of forces and a couple: resultant R, moment about O, pitch and a point of the axis. */
export function wrench(loads: Load[], couple: Vec3 = [0, 0, 0]) {
  const R = loads.reduce((s, l) => add(s, l.force), [0, 0, 0] as Vec3)
  const M = loads.reduce((s, l) => add(s, cross(l.at, l.force)), couple)
  const size = length(R)
  if (size < 1e-9) return { R, M, pitch: undefined, point: undefined, along: M }
  const pitch = dot(R, M) / (size * size)
  // The point of the axis nearest to O
  const point = scale(cross(R, M), 1 / (size * size))
  return { R, M, pitch, point, along: scale(R, pitch) }
}

/** Tensions of three cables from the load to the anchors, holding the force `load` at `knot`. */
export function cables(knot: Vec3, anchors: Vec3[], load: Vec3): number[] | undefined {
  const u = anchors.map((a) => unit(sub(a, knot)))
  return solve(
    [0, 1, 2].map((i) => u.map((e) => e[i])),
    scale(load, -1),
  )
}

/**
 * A horizontal plate of width a (x) and depth b (y), weight W at its middle and a load P at (px, py), held by a
 * ball joint at the origin, a hinge-like support at (a, 0) giving forces in y and z only, and a cable from the
 * corner (0, b) to the point (0, 0, h). Unknowns: the joint force (3), the support force (By, Bz) and the
 * cable tension T.
 */
export function plate(a: number, b: number, h: number, W: number, P: number, px: number, py: number) {
  const C: Vec3 = [0, b, 0],
    e = unit(sub([0, 0, h], C))
  const G: Vec3 = [a / 2, b / 2, 0],
    Q: Vec3 = [px, py, 0]
  const B: Vec3 = [a, 0, 0]
  // Columns: Ax, Ay, Az, By, Bz, T
  const forces: [Vec3, Vec3][] = [
    [
      [0, 0, 0],
      [1, 0, 0],
    ],
    [
      [0, 0, 0],
      [0, 1, 0],
    ],
    [
      [0, 0, 0],
      [0, 0, 1],
    ],
    [B, [0, 1, 0]],
    [B, [0, 0, 1]],
    [C, e],
  ]
  const applied: Load[] = [
    { at: G, force: [0, 0, -W] },
    { at: Q, force: [0, 0, -P] },
  ]
  const { R, M } = wrench(applied)
  const rows = [
    ...[0, 1, 2].map((i) => forces.map(([, f]) => f[i])),
    ...[0, 1, 2].map((i) => forces.map(([r, f]) => cross(r, f)[i])),
  ]
  const x = solve(rows, [...scale(R, -1), ...scale(M, -1)])
  if (!x) return undefined
  const [Ax, Ay, Az, By, Bz, T] = x
  return { A: [Ax, Ay, Az] as Vec3, B: [0, By, Bz] as Vec3, T, cable: e }
}

export interface Truss {
  joints: Vec3[]
  members: [number, number][]
  /** Fixed directions: [joint, axis] */
  supports: [number, 0 | 1 | 2][]
}

/** A tripod-and-ring space truss: three joints on the ground and one apex joint above them, w wide and h tall. */
export const tripod = (w: number, h: number): Truss => ({
  joints: [
    [w / 2, 0, 0],
    [-w / 4, (w * Math.sqrt(3)) / 4, 0],
    [-w / 4, (-w * Math.sqrt(3)) / 4, 0],
    [0, 0, h],
  ],
  members: [
    [0, 1],
    [1, 2],
    [2, 0],
    [0, 3],
    [1, 3],
    [2, 3],
  ],
  // Ball joint at 0, two directions at 1, one at 2: six reactions for a rigid body in space
  supports: [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 2],
    [2, 2],
  ],
})

/** Member forces (tension positive) and reactions, from 3 equations at every joint. */
export function solveTruss({ joints, members, supports }: Truss, loads: { joint: number; force: Vec3 }[]) {
  const rows: number[][] = [],
    rhs: number[] = []
  joints.forEach((p, j) => {
    const dirs = members.map(([a, b]) =>
      a === j ? unit(sub(joints[b], p)) : b === j ? unit(sub(joints[a], p)) : ([0, 0, 0] as Vec3),
    )
    for (const i of [0, 1, 2]) {
      rows.push([...dirs.map((d) => d[i]), ...supports.map(([s, axis]) => (s === j && axis === i ? 1 : 0))])
      rhs.push(-loads.reduce((sum, l) => sum + (l.joint === j ? l.force[i] : 0), 0))
    }
  })
  const x = solve(rows, rhs)
  return x && { forces: x.slice(0, members.length), reactions: x.slice(members.length) }
}

/** A block on a slope with a force P up the slope: what friction must supply and what it can. */
export function incline(angle: number, mu: number, W: number, P: number) {
  const N = W * Math.cos(angle)
  const needed = W * Math.sin(angle) - P // up the slope
  const limit = mu * N
  return {
    N,
    needed,
    limit,
    holds: Math.abs(needed) <= limit + 1e-9,
    friction: Math.max(-limit, Math.min(limit, needed)),
  }
}

/** Whether a block b wide and h tall, its loads acting at its centre, topples under this friction. */
export const topples = (friction: number, N: number, b: number, h: number): boolean =>
  Math.abs(friction) * h > N * b + 1e-9

/** Whether a block b wide and h tall tips before it slides, as the slope is raised. */
export const tipsFirst = (b: number, h: number, mu: number): boolean => b / h < mu

/** Greatest tension ratio T1/T2 of a belt wrapped through `beta` radians; `groove` is the V angle (π for flat). */
export const beltRatio = (mu: number, beta: number, groove = Math.PI): number =>
  Math.exp((mu * beta) / Math.sin(groove / 2))

export interface Part {
  /** Negative for a hole */
  mass: number
  at: Vec3
  /** Side lengths of the cuboid */
  size: Vec3
}

/** Centroid and inertia matrix about it, for cuboids with faces parallel to the axes (parallel-axis theorem). */
export function composite(parts: Part[]) {
  const mass = parts.reduce((s, p) => s + p.mass, 0)
  const centre = scale(
    parts.reduce((s, p) => add(s, scale(p.at, p.mass)), [0, 0, 0] as Vec3),
    1 / mass,
  )
  const I = [0, 1, 2].map(() => [0, 0, 0])
  for (const { mass: m, at, size } of parts) {
    const d = sub(at, centre)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const own = i === j ? (m / 12) * (dot(size, size) - size[i] ** 2) : 0
        I[i][j] += own + m * ((i === j ? dot(d, d) : 0) - d[i] * d[j])
      }
  }
  return { mass, centre, I }
}

/** Principal values and unit directions of a symmetric 3 × 3 matrix, by Jacobi rotations; largest first. */
export function principal(matrix: number[][]): { value: number; axis: Vec3 }[] {
  const A = matrix.map((row) => [...row])
  const V = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  for (let sweep = 0; sweep < 30; sweep++)
    for (const [p, q] of [
      [0, 1],
      [0, 2],
      [1, 2],
    ]) {
      if (Math.abs(A[p][q]) < 1e-12) continue
      const t = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]),
        c = Math.cos(t),
        s = Math.sin(t)
      for (let k = 0; k < 3; k++) {
        const [kp, kq] = [A[k][p], A[k][q]]
        A[k][p] = c * kp - s * kq
        A[k][q] = s * kp + c * kq
      }
      for (let k = 0; k < 3; k++) {
        const [pk, qk] = [A[p][k], A[q][k]]
        A[p][k] = c * pk - s * qk
        A[q][k] = s * pk + c * qk
        const [vp, vq] = [V[k][p], V[k][q]]
        V[k][p] = c * vp - s * vq
        V[k][q] = s * vp + c * vq
      }
    }
  return [0, 1, 2]
    .map((i) => ({ value: A[i][i], axis: [V[0][i], V[1][i], V[2][i]] as Vec3 }))
    .sort((a, b) => b.value - a.value)
}

/**
 * A scissor lift with links of length 2L carrying W, its feet joined by a tension spring of stiffness k and free
 * length L. At link angle th (radians): spring pull T, potential energy V and the push P on the sliding foot
 * that holds the lift there. P = 0 where the lift rests by itself.
 */
export function scissor(W: number, k: number, L: number, th: number) {
  const stretch = Math.max(0, 2 * L * Math.cos(th) - L)
  const T = k * stretch
  return { T, V: W * 2 * L * Math.sin(th) + (k * stretch ** 2) / 2, P: W / Math.tan(th) - T }
}

/** A simply supported beam of span L with a point load P at a and a uniform load w: reactions, V(x) and M(x). */
export function beam(P: number, a: number, w: number, L: number) {
  const RB = (P * a + (w * L * L) / 2) / L,
    RA = P + w * L - RB
  return {
    RA,
    RB,
    V: (x: number) => RA - w * x - (x > a ? P : 0),
    M: (x: number) => RA * x - (w * x * x) / 2 - (x > a ? P * (x - a) : 0),
  }
}
