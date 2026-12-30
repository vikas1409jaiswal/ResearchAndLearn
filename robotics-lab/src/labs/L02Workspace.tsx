import { useMemo } from 'react'
import { Choice, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { PresetNote } from '../components/PresetNote'
import { Arm, Cloud } from '../components/three'
import { usePresetArm } from '../lib/hooks'
import { fkChain, num, pos, qFromUI } from '../lib/math'
import { NAMED, PRESETS, type PresetKey } from '../lib/presets'

export default function L02Workspace() {
  const { key, setKey, P, u, setOne } = usePresetArm('articulated')
  const { positions, colors, bb } = useMemo(() => {
    const N = 6000,
      positions = new Float32Array(N * 3),
      colors = new Float32Array(N * 3)
    const mn = [1e9, 1e9, 1e9],
      mx = [-1e9, -1e9, -1e9]
    for (let n = 0; n < N; n++) {
      const uu = P.rows.map((r) => r.lo + Math.random() * (r.hi - r.lo))
      const p = pos(fkChain(P.rows, qFromUI(P.rows, uu))[P.rows.length])
      positions.set(p, n * 3)
      const h = Math.min(1, Math.max(0, p[2] / 3))
      colors.set([0.3 + 0.5 * h, 0.55, 1 - 0.5 * h], n * 3)
      p.forEach((x, i) => {
        mn[i] = Math.min(mn[i], x)
        mx[i] = Math.max(mx[i], x)
      })
    }
    return { positions, colors, bb: [mn, mx] }
  }, [P])
  const f = (x: number) => num(x, 2)
  return (
    <Lab
      title="Workspace explorer"
      sub="cloud = 6000 random reachable positions"
      cam={{ dist: 9, az: -55, el: 22, target: [0, 0, 1] }}
      readout={`\\text{bounding box: }x\\in[${f(bb[0][0])},${f(bb[1][0])}],\\ y\\in[${f(bb[0][1])},${f(bb[1][1])}],\\ z\\in[${f(bb[0][2])},${f(bb[1][2])}]\\ \\text{m}\\qquad \\text{DOF}=${P.rows.length}\\ (${P.cfg})`}
      controls={
        <>
          <Choice
            label="Robot"
            value={key}
            options={NAMED.map((k) => [k, PRESETS[k].title] as [PresetKey, string])}
            onChange={setKey}
          />
          {P.rows.map((r, i) => (
            <Slider
              key={key + i}
              label={r.t === 'R' ? `\\theta_${i + 1}` : `d_${i + 1}`}
              value={u[i]}
              min={r.lo}
              max={r.hi}
              {...(r.t === 'R' ? {} : { step: 0.05, unit: ' m' })}
              onChange={(x) => setOne(i, x)}
            />
          ))}
          <PresetNote preset={P} />
        </>
      }
    >
      <Cloud positions={positions} colors={colors} />
      <Arm rows={P.rows} q={qFromUI(P.rows, u)} frameLen={0.25} linkR={0.05} />
    </Lab>
  )
}
