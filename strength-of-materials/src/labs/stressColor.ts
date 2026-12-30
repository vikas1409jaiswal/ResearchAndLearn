/** Red, green, blue from 0 to 1 for a stress over its largest size: blue −1, pale 0, red +1. */
export function stressColor(value: number): [number, number, number] {
  const t = Math.min(1, Math.max(-1, value))
  const end = t >= 0 ? [0.75, 0.02, 0.04] : [0.02, 0.09, 0.75]
  const mix = (i: number) => 0.6 + (end[i] - 0.6) * Math.abs(t)
  return [mix(0), mix(1), mix(2)]
}
