import { useState } from 'react'
import { Btn, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Arm, Path } from '../components/three'
import { reducedMotion } from '@shared/three/useClock'
import { useRaf } from '@shared/vals'
import { D2R, pos, fkChain, type Vec3 } from '../lib/math'
import { PRESETS } from '../lib/presets'

const P = PRESETS.arm6

export default function Hero() {
  const [u, setU] = useState<number[]>(P.q0)
  const [auto, setAuto] = useState(() => !reducedMotion())
  const [trail, setTrail] = useState<Vec3[]>([])
  useRaf((_, t) => {
    const q = P.q0.map((q0, i) => q0 * 0.3 + 60 * Math.sin(t * 0.5 + i * 1.1) * (i < 3 ? 1 : 0.6))
    setU(q)
    setTrail((tr) => [
      ...tr.slice(-240),
      pos(
        fkChain(
          P.rows,
          q.map((x) => x * D2R),
        )[6],
      ),
    ])
  }, auto)
  const q = u.map((x) => x * D2R)
  return (
    <Lab
      title="Move this arm — then follow the lessons to learn how it works"
      sub="drag to orbit"
      cam={{ dist: 5.5, az: -45, el: 22, target: [0, 0, 1.3] }}
      controls={
        <>
          {u.map((x, i) => (
            <Slider
              key={i}
              label={`\\theta_${i + 1}`}
              value={Math.round(x)}
              min={-180}
              max={180}
              onChange={(v) => {
                setAuto(false)
                setU((s) => s.map((y, j) => (j === i ? v : y)))
              }}
            />
          ))}
          <Btn on={auto} onClick={() => setAuto(!auto)}>
            Auto-animate
          </Btn>
        </>
      }
    >
      <Arm rows={P.rows} q={q} frameLen={0.28} linkR={0.06} />
      <Path points={trail} color="#ffd166" />
    </Lab>
  )
}
