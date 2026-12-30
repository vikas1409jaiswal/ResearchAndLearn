import { rk4 } from '../../numeric.ts'
import { add, length, scale, unit, type Vec3 } from './vec.ts'

export type Field = (p: Vec3) => Vec3

/**
 * The field line through `start`: steps of length `ds` along the field (against it when `ds` is negative), by
 * fourth-order Runge–Kutta. It ends where the field vanishes or is not finite, or when `inside` says so.
 */
export function fieldLine(
  field: Field,
  start: Vec3,
  ds: number,
  steps: number,
  inside: (p: Vec3) => boolean = () => true,
): Vec3[] {
  const direction = (_: number, p: number[]) => unit(field(p as Vec3))
  const points: Vec3[] = [start]
  let p = start
  for (let i = 0; i < steps; i++) {
    if (!(length(field(p)) > 0)) break
    const next = rk4(direction, 0, p, ds) as Vec3
    if (!next.every(Number.isFinite) || !inside(next)) break
    points.push(next)
    p = next
  }
  return points
}

/** `n` points spread evenly over a sphere (the Fibonacci lattice). */
export function onSphere(n: number, radius: number, centre: Vec3 = [0, 0, 0]): Vec3[] {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: n }, (_, i) => {
    const z = 1 - (2 * (i + 0.5)) / n,
      r = Math.sqrt(1 - z * z)
    return add(centre, scale([r * Math.cos(golden * i), r * Math.sin(golden * i), z], radius))
  })
}
