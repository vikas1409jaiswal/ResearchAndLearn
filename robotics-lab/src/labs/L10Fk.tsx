import { useEffect, useMemo, useState } from 'react'
import { Btn, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Arm, Path } from '../components/three'
import { useVals } from '@shared/vals'
import { D2R, T4tex, fkChain, pos, type JointRow, type Vec3 } from '../lib/math'

export default function L10Fk() {
  const [v, set] = useVals({ t1: 35, t2: 50, l1: 2, l2: 1.5 })
  const rows = useMemo<JointRow[]>(
    () => [
      { t: 'R', th: 0, d: 0, a: v.l1, al: 0, lo: -180, hi: 180 },
      { t: 'R', th: 0, d: 0, a: v.l2, al: 0, lo: -180, hi: 180 },
    ],
    [v.l1, v.l2],
  )
  const q = useMemo(() => [v.t1 * D2R, v.t2 * D2R], [v.t1, v.t2])
  const T = fkChain(rows, q)[2]
  const p = pos(T)
  const [trail, setTrail] = useState<Vec3[]>([])
  useEffect(() => {
    setTrail((t) => [...t.slice(-400), p])
  }, [v.t1, v.t2, v.l1, v.l2]) // eslint-disable-line
  const c1 = Math.cos(q[0]),
    s1 = Math.sin(q[0]),
    c12 = Math.cos(q[0] + q[1]),
    s12 = Math.sin(q[0] + q[1])
  const err = Math.abs(p[0] - (v.l1 * c1 + v.l2 * c12)) + Math.abs(p[1] - (v.l1 * s1 + v.l2 * s12))
  return (
    <Lab
      title="Planar 2R arm — forward kinematics"
      cam={{ dist: 7, az: -70, el: 42, target: [1, 0.8, 0] }}
      readout={`{}^{Base}_{2}T=${T4tex(T)}\\quad\\text{(closed form }x=L_1c_1+L_2c_{12},\\ y=L_1s_1+L_2s_{12};\\ \\text{error}=${err.toExponential(0)}\\text{)}`}
      controls={
        <>
          <Slider label="\theta_1" value={v.t1} min={-180} max={180} onChange={(x) => set('t1', x)} />
          <Slider label="\theta_2" value={v.t2} min={-180} max={180} onChange={(x) => set('t2', x)} />
          <Slider
            label="L_1"
            value={v.l1}
            min={0.5}
            max={3}
            step={0.1}
            unit=""
            onChange={(x) => set('l1', x)}
          />
          <Slider
            label="L_2"
            value={v.l2}
            min={0.5}
            max={3}
            step={0.1}
            unit=""
            onChange={(x) => set('l2', x)}
          />
          <Btn onClick={() => setTrail([])}>Clear trail</Btn>
        </>
      }
    >
      <Arm rows={rows} q={q} frameLen={0.5} linkR={0.07} />
      <Path points={trail} />
    </Lab>
  )
}
