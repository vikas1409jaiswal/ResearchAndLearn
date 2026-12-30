import { useEffect, useRef, useState } from 'react'

/** Keyed state object: const [v, set] = useVals({a: 1, b: 'x'}); set('a', 2). setV replaces the whole object. */
export function useVals<T extends Record<string, number | string | boolean>>(init: T) {
  const [v, setV] = useState<T>(init)
  const set = <K extends keyof T>(k: K, x: T[K]) => setV((p) => ({ ...p, [k]: x }))
  return [v, set, setV] as const
}

/** requestAnimationFrame loop; cb gets (dt seconds, at most 0.1; elapsed seconds). */
export function useRaf(cb: (dt: number, t: number) => void, active = true) {
  const f = useRef(cb)
  f.current = cb
  useEffect(() => {
    if (!active) return
    let id = 0,
      last = performance.now()
    const t0 = last
    const loop = (now: number) => {
      // The stamp of the first frame can be older than `last`: time never runs backwards
      f.current(Math.max(0, Math.min((now - last) / 1000, 0.1)), Math.max(0, (now - t0) / 1000))
      last = now
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [active])
}

/** Number as TeX: d decimals, or a power of ten when it is very large or very small. */
export const fmt = (v: number, d = 2): string =>
  Number.isFinite(v)
    ? Math.abs(v) >= 1e5 || (v !== 0 && Math.abs(v) < 1e-3)
      ? v.toExponential(2).replace('e+', '\\times 10^{').replace('e-', '\\times 10^{-') + '}'
      : v.toFixed(d)
    : '\\text{n/a}'

/** n + 1 evenly spaced values from a to b. */
export const lin = (a: number, b: number, n: number): number[] =>
  Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
