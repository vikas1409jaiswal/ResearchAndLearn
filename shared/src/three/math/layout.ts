import { add, scale, sub, type Vec3 } from './vec.ts'

/**
 * A tree drawn downwards in the x–z plane: `parents[i]` is the parent of node i, and -1 for the root. Leaves take
 * equal places from left to right, and each parent sits over the middle of its children.
 */
export function treeLayout(parents: number[], dx = 1, dz = 1): Vec3[] {
  const children = parents.map((_, i) => parents.flatMap((p, c) => (p === i ? [c] : [])))
  const places: Vec3[] = parents.map(() => [0, 0, 0])
  let leaf = 0
  const place = (node: number, depth: number): number => {
    const below = children[node].map((c) => place(c, depth + 1))
    const x = below.length ? (below[0] + below[below.length - 1]) / 2 : leaf++ * dx
    places[node] = [x, 0, -depth * dz]
    return x
  }
  parents.forEach((p, i) => p < 0 && place(i, 0))
  const middle = ((leaf - 1) * dx) / 2
  return places.map(([x, y, z]) => [x - middle, y, z])
}

/** The point a share `t` (0 to 1) of the way from `a` to `b`. */
export const between = (a: Vec3, b: Vec3, t: number): Vec3 => add(a, scale(sub(b, a), t))

/** Centres of a grid of cells in the x–z plane, row by row from the top, the whole grid centred on the origin. */
export const gridLayout = (rows: number, columns: number, size = 1): Vec3[] =>
  Array.from({ length: rows * columns }, (_, i) => [
    ((i % columns) - (columns - 1) / 2) * size,
    0,
    ((rows - 1) / 2 - Math.floor(i / columns)) * size,
  ])
