/** Small numeric helpers for the labs: complex numbers, polynomial roots, ODE steps. */
export type Cx = [number, number]
export const cadd = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]]
export const csub = (a: Cx, b: Cx): Cx => [a[0] - b[0], a[1] - b[1]]
export const cmul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
export const cdiv = (a: Cx, b: Cx): Cx => {
  const d = b[0] * b[0] + b[1] * b[1] || 1e-30
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]
}
/** Two impedances in parallel. */
export const cpar = (a: Cx, b: Cx): Cx => cdiv(cmul(a, b), cadd(a, b))
/** Complex number from its magnitude and angle (radians). */
export const cpolar = (m: number, th: number): Cx => [m * Math.cos(th), m * Math.sin(th)]
export const cabs = (a: Cx) => Math.hypot(a[0], a[1])
export const carg = (a: Cx) => Math.atan2(a[1], a[0])

/** Polynomial with coefficients highest power first. Evaluate at complex s. */
export function peval(p: number[], s: Cx): Cx {
  let r: Cx = [0, 0]
  for (const c of p) r = cadd(cmul(r, s), [c, 0])
  return r
}
export const pmul = (a: number[], b: number[]) => {
  const r = new Array(a.length + b.length - 1).fill(0)
  a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y)))
  return r
}
export const padd = (a: number[], b: number[]) => {
  const n = Math.max(a.length, b.length),
    r = new Array(n).fill(0)
  a.forEach((x, i) => (r[n - a.length + i] += x))
  b.forEach((x, i) => (r[n - b.length + i] += x))
  return r
}
export const pscale = (a: number[], k: number) => a.map((x) => x * k)
/** Roots by Durand–Kerner. Leading zeros are dropped. */
export function roots(p: number[]): Cx[] {
  while (p.length > 1 && Math.abs(p[0]) < 1e-14) p = p.slice(1)
  const n = p.length - 1
  if (n < 1) return []
  const a = p.map((x) => x / p[0])
  let z: Cx[] = Array.from({ length: n }, (_, k) => {
    const ang = (2 * Math.PI * k) / n + 0.4,
      r = 1 + Math.max(...a.slice(1).map(Math.abs)) * 0.5
    return [r * Math.cos(ang), r * Math.sin(ang)] as Cx
  })
  for (let it = 0; it < 200; it++) {
    let moved = 0
    z = z.map((zi, i) => {
      let den: Cx = [1, 0]
      z.forEach((zj, j) => {
        if (j !== i) den = cmul(den, csub(zi, zj))
      })
      const d = cdiv(peval(a, zi), den)
      moved = Math.max(moved, cabs(d))
      return csub(zi, d)
    })
    if (moved < 1e-12) break
  }
  return z.map(([x, y]) => [Math.abs(x) < 1e-9 ? 0 : x, Math.abs(y) < 1e-9 ? 0 : y] as Cx)
}
/** Stands in for a zero in the first column of a Routh array. */
export const ROUTH_EPS = 1e-9
/**
 * Routh array for polynomial p (highest power first). Returns rows and the number of sign changes in column 1.
 * A row of zeros is replaced by the derivative of the auxiliary polynomial, which the row above it holds. A single
 * zero in the first column is replaced by a small positive number, ROUTH_EPS.
 */
export function routh(p: number[]): { rows: number[][]; changes: number } {
  const n = p.length - 1,
    w = Math.ceil((n + 1) / 2)
  const rows: number[][] = [
    Array.from({ length: w }, (_, i) => p[2 * i] ?? 0),
    Array.from({ length: w }, (_, i) => p[2 * i + 1] ?? 0),
  ]
  for (let r = 2; r <= n; r++) {
    const a = rows[r - 2],
      b = rows[r - 1]
    if (b.every((v) => Math.abs(v) < 1e-12)) {
      const power = n - r + 2 // of the first term in row a; the others go down by 2
      a.forEach((v, i) => (b[i] = v * Math.max(0, power - 2 * i)))
    }
    if (Math.abs(b[0]) < 1e-12) b[0] = ROUTH_EPS
    const piv = b[0]
    rows.push(Array.from({ length: w }, (_, i) => (piv * (a[i + 1] ?? 0) - a[0] * (b[i + 1] ?? 0)) / piv))
  }
  const col = rows.map((r) => r[0])
  let changes = 0
  for (let i = 1; i < col.length; i++) if (col[i] * col[i - 1] < 0) changes++
  return { rows, changes }
}
/** One RK4 step for dx/dt = f(t, x). */
export function rk4(f: (t: number, x: number[]) => number[], t: number, x: number[], h: number): number[] {
  const add = (a: number[], b: number[], k: number) => a.map((v, i) => v + k * b[i])
  const k1 = f(t, x),
    k2 = f(t + h / 2, add(x, k1, h / 2)),
    k3 = f(t + h / 2, add(x, k2, h / 2)),
    k4 = f(t + h, add(x, k3, h))
  return x.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]))
}
