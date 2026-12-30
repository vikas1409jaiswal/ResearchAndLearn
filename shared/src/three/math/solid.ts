import { add, length, scale, sub, type Vec3 } from './vec.ts'

/** Outline of a ring from `rIn` to `rOut` between two angles (radians), as x, y points. */
export function annulus(rIn: number, rOut: number, from: number, to: number, n = 48): [number, number][] {
  const arc = (r: number, a: number, b: number): [number, number][] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = a + ((b - a) * i) / n
      return [r * Math.cos(t), r * Math.sin(t)]
    })
  return [...arc(rOut, from, to), ...arc(rIn, to, from)]
}

/**
 * The longitudes of a three.js sphere with a wedge of `cut` degrees left out, as [start, length] in radians.
 * With the sphere turned a quarter turn about x, so that its poles lie on z, the wedge faces −y.
 */
export const ballArc = (cut: number): [number, number] => [
  Math.PI / 2 + (cut * Math.PI) / 360,
  2 * Math.PI - (cut * Math.PI) / 180,
]

/** Where the plane `p[axis] = at` cuts the triangles of a mesh, as line segments. */
export function planeCut(
  positions: ArrayLike<number>,
  indices: ArrayLike<number>,
  axis: 0 | 1 | 2,
  at: number,
): [Vec3, Vec3][] {
  const vertex = (i: number): Vec3 => [positions[3 * i], positions[3 * i + 1], positions[3 * i + 2]]
  const segments: [Vec3, Vec3][] = []
  for (let t = 0; t + 2 < indices.length; t += 3) {
    const corners = [vertex(indices[t]), vertex(indices[t + 1]), vertex(indices[t + 2])]
    const points = corners.flatMap((a, k) => {
      const b = corners[(k + 1) % 3]
      const da = a[axis] - at,
        db = b[axis] - at
      return da < 0 !== db < 0 ? [add(a, scale(sub(b, a), da / (da - db)))] : []
    })
    if (points.length === 2 && length(sub(points[0], points[1])) > 1e-9) segments.push([points[0], points[1]])
  }
  return segments
}

/** The vertices of a mesh moved by `displacement`, magnified by `factor`, and how far each one moved. */
export function deform(
  positions: ArrayLike<number>,
  displacement: (p: Vec3) => Vec3,
  factor: number,
): { positions: number[]; moved: number[] } {
  const out: number[] = [],
    moved: number[] = []
  for (let i = 0; i + 2 < positions.length; i += 3) {
    const p: Vec3 = [positions[i], positions[i + 1], positions[i + 2]]
    const u = displacement(p)
    out.push(...add(p, scale(u, factor)))
    moved.push(length(u))
  }
  return { positions: out, moved }
}
