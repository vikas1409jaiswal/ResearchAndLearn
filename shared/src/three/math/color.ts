// The "viridis" colour map: it gets steadily lighter, so it reads in grey and with colour blindness.
const STOPS = [
  [68, 1, 84],
  [72, 40, 120],
  [62, 74, 137],
  [49, 104, 142],
  [38, 130, 142],
  [31, 158, 137],
  [53, 183, 121],
  [110, 206, 88],
  [181, 222, 43],
  [253, 231, 37],
]

/** Red, green and blue from 0 to 1 for a value from 0 to 1; values outside take the end colours. */
export function colorMap(value: number): [number, number, number] {
  const t = (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0) * (STOPS.length - 1)
  const i = Math.min(Math.floor(t), STOPS.length - 2),
    f = t - i
  const mix = (c: number) => (STOPS[i][c] + (STOPS[i + 1][c] - STOPS[i][c]) * f) / 255
  return [mix(0), mix(1), mix(2)]
}

export const cssColor = (value: number): string =>
  `rgb(${colorMap(value)
    .map((c) => Math.round(c * 255))
    .join(',')})`

/** Where `v` lies from `min` (0) to `max` (1); a half when they are equal. */
export const share = (v: number, min: number, max: number): number =>
  max > min ? (v - min) / (max - min) : 0.5
