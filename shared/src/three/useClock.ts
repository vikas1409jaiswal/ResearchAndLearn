import { useState } from 'react'
import { useRaf } from '../vals.ts'

/** Whether the student asks for less motion: then nothing moves until they press play. */
export const reducedMotion = (): boolean =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

export interface Clock {
  t: number
  duration: number
  playing: boolean
  speed: number
  toggle: () => void
  /** Moves a fortieth of the duration on, and pauses */
  step: () => void
  set: (t: number) => void
  setSpeed: (speed: number) => void
}

/** Time for an animation, shared by everything that shows it. It starts again after `duration` seconds. */
export function useClock(duration: number): Clock {
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(() => !reducedMotion())
  const [speed, setSpeed] = useState(1)
  useRaf((dt) => setT((now) => (now + dt * speed) % duration), playing)
  return {
    t,
    duration,
    playing,
    speed,
    toggle: () => setPlaying((p) => !p),
    step: () => {
      setPlaying(false)
      setT((now) => (now + duration / 40) % duration)
    },
    set: (x) => {
      setPlaying(false)
      setT(x)
    },
    setSpeed,
  }
}
