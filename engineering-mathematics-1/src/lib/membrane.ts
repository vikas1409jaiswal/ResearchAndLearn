/** Normal modes of a square membrane of side L held at its edge, with wave speed c. */
export const frequency = (m: number, n: number, c: number, L: number): number =>
  (c / (2 * L)) * Math.hypot(m, n)

export const mode = (m: number, n: number, L: number, x: number, y: number): number =>
  Math.sin((m * Math.PI * x) / L) * Math.sin((n * Math.PI * y) / L)

/** The mode (m, n) and, in the share `mix`, its partner (n, m), released from rest. */
export function displacement(
  { m, n, mix, c, L }: { m: number; n: number; mix: number; c: number; L: number },
  x: number,
  y: number,
  t: number,
): number {
  const shape = (1 - mix) * mode(m, n, L, x, y) + mix * mode(n, m, L, x, y)
  return shape * Math.cos(2 * Math.PI * frequency(m, n, c, L) * t)
}

/** d'Alembert: a shape released from rest on a long string splits into two halves. */
export const dalembert = (f: (x: number) => number, c: number, x: number, t: number): number =>
  (f(x - c * t) + f(x + c * t)) / 2
