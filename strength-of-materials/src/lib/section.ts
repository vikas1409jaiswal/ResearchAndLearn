export type SecType = 'rect' | 'circle' | 'ibeam'
export const SEC_OPTS: [SecType, string][] = [
  ['rect', 'Rectangle'],
  ['circle', 'Circle'],
  ['ibeam', 'I-beam'],
]
/** Symmetric cross-section; all lengths in mm. y measured from the centroid. */
export function makeSection(type: SecType, b: number, h: number, tf: number, tw: number) {
  const H = type === 'circle' ? b : h,
    half = H / 2
  const w = (y: number) => {
    if (Math.abs(y) > half) return 0
    if (type === 'rect') return b
    if (type === 'circle') return 2 * Math.sqrt(Math.max(0, half * half - y * y))
    return Math.abs(y) > half - tf ? b : tw
  }
  const n = 800,
    dy = H / n,
    ys = Array.from({ length: n + 1 }, (_, i) => -half + i * dy)
  const sum = (f: (y: number) => number) => {
    let s = 0
    for (let i = 0; i < n; i++) {
      const y = -half + (i + 0.5) * dy
      s += f(y) * dy
    }
    return s
  }
  const A = sum((y) => w(y)),
    I = sum((y) => y * y * w(y)),
    Zp = sum((y) => Math.abs(y) * w(y)) // plastic section modulus S_p = ∫|y|b dy
  /** first moment of area above level y (Q) */
  const Q = (y: number) => {
    let s = 0
    const m = 300,
      d = (half - y) / m
    for (let i = 0; i < m; i++) {
      const t = y + (i + 0.5) * d
      s += t * w(t) * d
    }
    return s
  }
  return { w, ys, H, half, A, I, Zp, Q, c: half, S: I / half }
}
