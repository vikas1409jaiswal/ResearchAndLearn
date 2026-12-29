import { useMemo, useSyncExternalStore } from 'react'

export type Topic = 'frames' | 'rotations' | 'rpy' | 'dh' | 'fk' | 'ik' | 'jacobian' | 'concepts'
export const TOPICS: { id: Topic; name: string; lesson: string; blurb: string }[] = [
  { id: 'frames', name: 'Frames & poses', lesson: '04', blurb: 'position + orientation of a frame' },
  { id: 'rotations', name: 'Rotation composition', lesson: '06', blurb: 'order, fixed vs local axes' },
  { id: 'rpy', name: 'Roll-pitch-yaw', lesson: '08', blurb: 'α, β, ψ and gimbal lock' },
  { id: 'dh', name: 'Denavit–Hartenberg', lesson: '09', blurb: 'reading & writing DH tables' },
  { id: 'fk', name: 'Forward kinematics', lesson: '10', blurb: 'joints → hand pose' },
  { id: 'ik', name: 'Inverse kinematics', lesson: '12', blurb: 'hand pose → joints' },
  { id: 'jacobian', name: 'Jacobian & singularity', lesson: '13', blurb: 'velocity, lost directions' },
  { id: 'concepts', name: 'Core concepts', lesson: '01', blurb: 'definitions & formulas' },
]

const KEY = 'rlab.progress.v1'
type Store = Partial<Record<Topic, number[]>>
const EVT = 'rlab-progress'

const raw = () => localStorage.getItem(KEY) ?? '{}'
const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVT, cb)
    window.removeEventListener('storage', cb)
  }
}

/** Save one attempt (score 0–100) for a topic. */
export function record(topic: Topic, score: number) {
  const s = JSON.parse(raw()) as Store
  s[topic] = [...(s[topic] ?? []), Math.round(Math.max(0, Math.min(100, score)))].slice(-30)
  localStorage.setItem(KEY, JSON.stringify(s))
  window.dispatchEvent(new Event(EVT))
}
export function resetProgress() {
  localStorage.removeItem(KEY)
  window.dispatchEvent(new Event(EVT))
}

/** Mastery = mean of the last 5 attempts (null = not tried). */
export const mastery = (scores?: number[]): number | null =>
  scores?.length ? Math.round(scores.slice(-5).reduce((a, b) => a + b, 0) / Math.min(5, scores.length)) : null

export function useProgress(): Store {
  const s = useSyncExternalStore(subscribe, raw)
  return useMemo(() => JSON.parse(s) as Store, [s])
}
