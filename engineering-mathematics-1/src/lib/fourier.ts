/** Sine series of three waves of period 2π and height 1. */
export type Wave = 'square' | 'sawtooth' | 'triangle'

export function coefficient(wave: Wave, n: number): number {
  if (wave === 'sawtooth') return ((n % 2 ? 1 : -1) * 2) / (Math.PI * n)
  if (n % 2 === 0) return 0
  if (wave === 'square') return 4 / (Math.PI * n)
  return ((n % 4 === 1 ? 1 : -1) * 8) / (Math.PI * n) ** 2
}

/** The first `terms` terms that are not zero, as [harmonic, coefficient]. */
export function harmonics(wave: Wave, terms: number): [number, number][] {
  const step = wave === 'sawtooth' ? 1 : 2
  return Array.from({ length: terms }, (_, i): [number, number] => {
    const n = 1 + i * step
    return [n, coefficient(wave, n)]
  })
}

export const partialSum = (wave: Wave, terms: number, t: number): number =>
  harmonics(wave, terms).reduce((sum, [n, b]) => sum + b * Math.sin(n * t), 0)

/** Mean of f² over a period. */
export const power = (wave: Wave): number => (wave === 'square' ? 1 : 1 / 3)

/** Share of the power carried by the first terms: Parseval. */
export const powerShare = (wave: Wave, terms: number): number =>
  harmonics(wave, terms).reduce((sum, [, b]) => sum + (b * b) / 2, 0) / power(wave)

/** The centres of the turning circles at time t, ending at the tip (its height is the partial sum). */
export function epicycles(wave: Wave, terms: number, t: number): [number, number][] {
  const points: [number, number][] = [[0, 0]]
  for (const [n, b] of harmonics(wave, terms)) {
    const [x, y] = points[points.length - 1]
    points.push([x + b * Math.cos(n * t), y + b * Math.sin(n * t)])
  }
  return points
}
