// Explicit finite differences in one space dimension on 0 ≤ x ≤ 1.

export type Equation = 'heat' | 'advection'

/**
 * Rows u[n][j] of the solution. `r` is αΔt/Δx² for heat (ends held at 0) and the Courant number aΔt/Δx for
 * advection to the right (upwind, periodic).
 */
export function march(equation: Equation, r: number, points: number, steps: number): number[][] {
  // A narrow hump, so that every wavelength is present
  const start = Array.from({ length: points + 1 }, (_, j) => {
    const x = j / points
    return Math.max(0, 1 - Math.abs(x - 0.3) / 0.15)
  })
  const out = [start]
  for (let n = 0; n < steps; n++) {
    const u = out[n]
    const next =
      equation === 'heat'
        ? u.map((v, j) => (j === 0 || j === points ? 0 : v + r * (u[j + 1] - 2 * v + u[j - 1])))
        : u.map((v, j) => v - r * (v - u[j === 0 ? points - 1 : j - 1]))
    out.push(next)
  }
  return out
}

/** The largest |g| over all wave numbers: von Neumann's amplification factor. */
export function worstGrowth(equation: Equation, r: number, samples = 360): number {
  let worst = 0
  for (let k = 0; k <= samples; k++) {
    const t = (Math.PI * k) / samples
    const g =
      equation === 'heat'
        ? Math.abs(1 - 4 * r * Math.sin(t / 2) ** 2)
        : Math.hypot(1 - r + r * Math.cos(t), r * Math.sin(t))
    worst = Math.max(worst, g)
  }
  return worst
}
