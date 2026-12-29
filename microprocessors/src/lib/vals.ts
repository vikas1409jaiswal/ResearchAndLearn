import { useState } from 'react'
/** Keyed state object: const [v, set] = useVals({a: 1, b: 'x'}); set('a', 2) */
export function useVals<T extends Record<string, number | string | boolean>>(init: T) {
  const [v, setV] = useState<T>(init)
  const set = <K extends keyof T>(k: K, x: T[K]) => setV((p) => ({ ...p, [k]: x }))
  return [v, set] as const
}
export const fmt = (v: number, d = 2): string =>
  Number.isFinite(v)
    ? Math.abs(v) >= 1e5 || (v !== 0 && Math.abs(v) < 1e-3)
      ? v.toExponential(2).replace('e+', '\\times 10^{').replace('e-', '\\times 10^{-') + '}'
      : v.toFixed(d)
    : '\\text{n/a}'
export const lin = (a: number, b: number, n: number): number[] =>
  Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
