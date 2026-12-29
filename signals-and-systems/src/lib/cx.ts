export type Cx = [number, number]
export const add = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]]
export const mul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
export const div = (a: Cx, b: Cx): Cx => {
  const d = b[0] * b[0] + b[1] * b[1]
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]
}
export const par = (a: Cx, b: Cx): Cx => div(mul(a, b), add(a, b))
export const abs = (a: Cx) => Math.hypot(a[0], a[1])
export const arg = (a: Cx) => Math.atan2(a[1], a[0])
export const polar = (m: number, th: number): Cx => [m * Math.cos(th), m * Math.sin(th)]
