import type { Vec3 } from './vec.ts'

export type Range = [number, number]
export type Height = (x: number, y: number) => number

export interface Mesh {
  /** x, y, z of each vertex */
  positions: number[]
  /** Three vertices for each triangle */
  indices: number[]
  zMin: number
  zMax: number
}

/** The surface z = f(x, y) as triangles on an n × n grid. A value that is not finite becomes 0. */
export function surfaceMesh(f: Height, x: Range, y: Range, n: number): Mesh {
  const positions: number[] = [],
    indices: number[] = []
  let zMin = Infinity,
    zMax = -Infinity
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const px = x[0] + ((x[1] - x[0]) * i) / n,
        py = y[0] + ((y[1] - y[0]) * j) / n
      const value = f(px, py)
      const z = Number.isFinite(value) ? value : 0
      zMin = Math.min(zMin, z)
      zMax = Math.max(zMax, z)
      positions.push(px, py, z)
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + 1,
        c = a + n + 1,
        d = c + 1
      indices.push(a, b, d, a, d, c)
    }
  return { positions, indices, zMin, zMax }
}

/** Where f(x, y) = level, as line segments at that height (marching squares). */
export function contour(f: Height, x: Range, y: Range, n: number, level: number): [Vec3, Vec3][] {
  const at = (i: number, j: number): Vec3 => {
    const px = x[0] + ((x[1] - x[0]) * i) / n,
      py = y[0] + ((y[1] - y[0]) * j) / n
    return [px, py, f(px, py) - level]
  }
  const cross = (a: Vec3, b: Vec3): Vec3 => {
    const t = a[2] / (a[2] - b[2])
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, level]
  }
  const segments: [Vec3, Vec3][] = []
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const corners = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      if (corners.some((c) => !Number.isFinite(c[2]))) continue
      const points = corners.flatMap((a, k) => {
        const b = corners[(k + 1) % 4]
        return a[2] < 0 !== b[2] < 0 ? [cross(a, b)] : []
      })
      // A saddle crosses all four edges. The value at the middle of the cell says which corners the two
      // segments cut off: the other pair is joined through the middle.
      if (points.length === 4) {
        const middle = corners.reduce((sum, c) => sum + c[2], 0) / 4
        if (middle < 0 !== corners[0][2] < 0) points.unshift(points.pop()!)
      }
      for (let k = 0; k + 1 < points.length; k += 2) segments.push([points[k], points[k + 1]])
    }
  return segments
}
