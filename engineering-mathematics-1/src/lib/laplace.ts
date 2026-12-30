/** Transforms of simple signals, their poles, and their size over the complex plane. */
export type Signal = 'step' | 'exponential' | 'sine' | 'ramp'
export type Complex = [number, number]

const multiply = (a: Complex, b: Complex): Complex => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]

/** Poles of F(s): step 1/s, e^(-at) 1/(s+a), e^(-at) sin wt w/((s+a)²+w²), t e^(-at) 1/(s+a)². */
export function poles(signal: Signal, a: number, w: number): Complex[] {
  if (signal === 'step') return [[0, 0]]
  if (signal === 'exponential') return [[-a, 0]]
  if (signal === 'ramp')
    return [
      [-a, 0],
      [-a, 0],
    ]
  return [
    [-a, w],
    [-a, -w],
  ]
}

/** |F(σ + jω)|; infinite at a pole. */
export function magnitude(signal: Signal, a: number, w: number, s: Complex): number {
  let bottom: Complex = [1, 0]
  for (const [re, im] of poles(signal, a, w)) bottom = multiply(bottom, [s[0] - re, s[1] - im])
  const size = Math.hypot(...bottom)
  return (signal === 'sine' ? Math.abs(w) : 1) / size
}

export function signalAt(signal: Signal, a: number, w: number, t: number): number {
  if (signal === 'step') return 1
  if (signal === 'exponential') return Math.exp(-a * t)
  if (signal === 'ramp') return t * Math.exp(-a * t)
  return Math.exp(-a * t) * Math.sin(w * t)
}

/** The defining integral, cut off at T; for checking the table. Only for s to the right of the poles. */
export function integral(signal: Signal, a: number, w: number, s: number, T = 60, n = 60000): number {
  const h = T / n
  let sum = 0
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * h
    sum += signalAt(signal, a, w, t) * Math.exp(-s * t)
  }
  return sum * h
}
