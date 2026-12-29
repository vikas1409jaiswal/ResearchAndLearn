import { useState } from 'react'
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
