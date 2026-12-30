/** x' = A x for a 2×2 matrix: its exact solution and the kind of equilibrium at the origin. */
export type System = [a: number, b: number, c: number, d: number]

/** e^{At}, from A = m I + N with N² = q I. */
export function expm([a, b, c, d]: System, t: number): System {
  const m = (a + d) / 2,
    n = (a - d) / 2
  const q = n * n + b * c
  const root = Math.sqrt(Math.abs(q))
  let even = 1,
    odd = t
  if (q > 1e-12) {
    even = Math.cosh(root * t)
    odd = Math.sinh(root * t) / root
  } else if (q < -1e-12) {
    even = Math.cos(root * t)
    odd = Math.sin(root * t) / root
  }
  const grow = Math.exp(m * t)
  return [grow * (even + odd * n), grow * odd * b, grow * odd * c, grow * (even - odd * n)]
}

export function at(system: System, start: [number, number], t: number): [number, number] {
  const [a, b, c, d] = expm(system, t)
  return [a * start[0] + b * start[1], c * start[0] + d * start[1]]
}

export function classify([a, b, c, d]: System): string {
  const trace = a + d,
    det = a * d - b * c
  if ([a, b, c, d].every((x) => x === 0)) return 'every point is an equilibrium'
  if (det < -1e-9) return 'saddle'
  if (det <= 1e-9) return 'line of equilibria'
  const disc = trace * trace - 4 * det
  if (Math.abs(trace) <= 1e-9) return 'centre'
  const kind = disc < -1e-9 ? 'spiral' : disc <= 1e-9 ? 'improper or star node' : 'node'
  return `${trace < 0 ? 'stable' : 'unstable'} ${kind}`
}
