/** Elimination: rank, the kind of solution of a system, and the factorisation A = LU. */
export type Matrix = number[][]

const TINY = 1e-9

export function rank(A: Matrix): number {
  const M = A.map((row) => [...row])
  let done = 0
  for (let col = 0; col < (M[0]?.length ?? 0) && done < M.length; col++) {
    let best = done
    for (let r = done + 1; r < M.length; r++) if (Math.abs(M[r][col]) > Math.abs(M[best][col])) best = r
    if (Math.abs(M[best][col]) < TINY) continue
    ;[M[done], M[best]] = [M[best], M[done]]
    for (let r = done + 1; r < M.length; r++) {
      const factor = M[r][col] / M[done][col]
      M[r] = M[r].map((x, j) => x - factor * M[done][j])
    }
    done++
  }
  return done
}

export type Solutions = 'one' | 'many' | 'none'

export function solutions(A: Matrix, b: number[]): Solutions {
  const r = rank(A)
  if (rank(A.map((row, i) => [...row, b[i]])) > r) return 'none'
  return r === A[0].length ? 'one' : 'many'
}

/** L (unit lower triangular) and U with A = LU, without exchanging rows; null when a pivot is zero. */
export function lu(A: Matrix): { L: Matrix; U: Matrix } | null {
  const n = A.length
  const L = A.map((_, i) => A.map((_, j) => Number(i === j)))
  const U = A.map((row) => [...row])
  for (let col = 0; col < n - 1; col++) {
    if (Math.abs(U[col][col]) < TINY) return null
    for (let r = col + 1; r < n; r++) {
      L[r][col] = U[r][col] / U[col][col]
      U[r] = U[r].map((x, j) => x - L[r][col] * U[col][j])
    }
  }
  return { L, U }
}

/** The one solution of a square system, by elimination with row exchanges; null when there is not one. */
export function solve(A: Matrix, b: number[]): number[] | null {
  const n = A.length
  const M = A.map((row, i) => [...row, b[i]])
  for (let col = 0; col < n; col++) {
    let best = col
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[best][col])) best = r
    if (Math.abs(M[best][col]) < TINY) return null
    ;[M[col], M[best]] = [M[best], M[col]]
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / M[col][col]
      M[r] = M[r].map((x, j) => x - factor * M[col][j])
    }
  }
  const x = Array.from({ length: n }, () => 0)
  for (let i = n - 1; i >= 0; i--) {
    let rest = M[i][n]
    for (let j = i + 1; j < n; j++) rest -= M[i][j] * x[j]
    x[i] = rest / M[i][i]
  }
  return x
}

/** Three planes for the lab: the third is the sum of the first two, tipped by t and moved by s. */
export function threePlanes(t: number, s: number): { A: Matrix; b: number[] } {
  return {
    A: [
      [1, 1, 1],
      [1, -1, 1],
      [2, 0, 2 + t],
    ],
    b: [1, 0, 1 + s],
  }
}
