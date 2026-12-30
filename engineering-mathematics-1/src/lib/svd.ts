/** Singular value decomposition of a 3×3 matrix: A = Σ sᵢ uᵢ vᵢᵀ with s₁ ≥ s₂ ≥ s₃ ≥ 0. */
export type Vec = [number, number, number]
export type Matrix3 = [Vec, Vec, Vec]

const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const apply = (A: Matrix3, x: Vec): Vec => [dot(A[0], x), dot(A[1], x), dot(A[2], x)]
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const unit = (a: Vec): Vec => {
  const size = Math.hypot(...a)
  return [a[0] / size, a[1] / size, a[2] / size]
}

/** Eigenvalues and orthonormal eigenvectors of a symmetric 3×3 matrix, by Jacobi rotations. */
export function symmetricEigen(S: Matrix3): { values: number[]; vectors: Vec[] } {
  const M = S.map((r) => [...r])
  const V = [0, 1, 2].map((i) => [0, 1, 2].map((j) => Number(i === j)))
  for (let sweep = 0; sweep < 30; sweep++)
    for (const [p, q] of [
      [0, 1],
      [0, 2],
      [1, 2],
    ]) {
      if (Math.abs(M[p][q]) < 1e-14) continue
      const angle = Math.atan2(2 * M[p][q], M[q][q] - M[p][p]) / 2
      const c = Math.cos(angle),
        s = Math.sin(angle)
      for (const X of [M, V])
        for (const row of X) [row[p], row[q]] = [c * row[p] - s * row[q], s * row[p] + c * row[q]]
      for (let j = 0; j < 3; j++) [M[p][j], M[q][j]] = [c * M[p][j] - s * M[q][j], s * M[p][j] + c * M[q][j]]
    }
  const order = [0, 1, 2].sort((i, j) => M[j][j] - M[i][i])
  return {
    values: order.map((i) => M[i][i]),
    vectors: order.map((i): Vec => [V[0][i], V[1][i], V[2][i]]),
  }
}

export function svd(A: Matrix3): { u: Vec[]; s: number[]; v: Vec[] } {
  const AtA = [0, 1, 2].map((i) =>
    [0, 1, 2].map((j) => A[0][i] * A[0][j] + A[1][i] * A[1][j] + A[2][i] * A[2][j]),
  ) as Matrix3
  const { values, vectors: v } = symmetricEigen(AtA)
  const s = values.map((x) => Math.sqrt(Math.max(x, 0)))
  const small = 1e-7 * Math.max(s[0], 1)
  const u: Vec[] = []
  for (let i = 0; i < 3; i++) {
    if (s[i] > small) u.push(unit(apply(A, v[i])))
    else {
      s[i] = 0
      // any unit vector at right angles to those found
      if (u.length === 2) u.push(unit(cross(u[0], u[1])))
      else if (u.length === 1) u.push(unit(cross(u[0], Math.abs(u[0][0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])))
      else u.push([1, 0, 0])
    }
  }
  return { u, s, v }
}

/** The sum of the first k terms: the closest matrix of rank at most k. */
export function rankK(A: Matrix3, k: number): Matrix3 {
  const { u, s, v } = svd(A)
  return [0, 1, 2].map((i) =>
    [0, 1, 2].map((j) => {
      let sum = 0
      for (let r = 0; r < k; r++) sum += s[r] * u[r][i] * v[r][j]
      return sum
    }),
  ) as Matrix3
}
