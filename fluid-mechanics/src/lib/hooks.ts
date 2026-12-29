import { useEffect, useRef } from 'react'
/** requestAnimationFrame loop; cb gets dt in seconds (clamped to 0.1). */
export function useRaf(cb: (dt: number) => void, active = true) {
  const f = useRef(cb)
  f.current = cb
  useEffect(() => {
    if (!active) return
    let id = 0,
      last = performance.now()
    const loop = (now: number) => {
      f.current(Math.min((now - last) / 1000, 0.1))
      last = now
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [active])
}
