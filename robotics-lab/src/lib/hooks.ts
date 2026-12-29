import { useEffect, useRef, useState } from 'react'

/** Keyed state object: const [v, set] = useVals({a: 1, b: 'x'}); set('a', 2) */
export function useVals<T extends Record<string, number | string | boolean>>(init: T) {
  const [v, setV] = useState<T>(init)
  const set = <K extends keyof T>(k: K, x: T[K]) => setV((p) => ({ ...p, [k]: x }))
  return [v, set, setV] as const
}

/** requestAnimationFrame loop; cb gets (dt seconds, elapsed seconds). */
export function useRaf(cb: (dt: number, t: number) => void, active = true) {
  const f = useRef(cb)
  f.current = cb
  useEffect(() => {
    if (!active) return
    let id = 0,
      last = performance.now()
    const t0 = last
    const loop = (now: number) => {
      f.current(Math.min((now - last) / 1000, 0.1), (now - t0) / 1000)
      last = now
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [active])
}

import { PRESETS, type PresetKey } from './presets'
/** Selected preset arm + its slider values. */
export function usePresetArm(initial: PresetKey) {
  const [key, setKeyRaw] = useState<PresetKey>(initial)
  const [u, setU] = useState<number[]>(PRESETS[initial].q0)
  const setKey = (k: PresetKey) => {
    setKeyRaw(k)
    setU(PRESETS[k].q0)
  }
  const setOne = (i: number, x: number) => setU((p) => p.map((v, j) => (j === i ? x : v)))
  return { key, setKey, P: PRESETS[key], u, setOne }
}
