import { Choice, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { PresetNote } from '../components/PresetNote'
import { Arm } from '../components/three'
import { usePresetArm } from '../lib/hooks'
import { T4tex, fkChain, qFromUI } from '../lib/math'
import { dhTableTex, PRESETS, type PresetKey } from '../lib/presets'

const KEYS: PresetKey[] = ['cartesian', 'cylindrical', 'spherical', 'scara', 'articulated', 'arm6']

export default function L11Spatial() {
  const { key, setKey, P, u, setOne } = usePresetArm('articulated')
  const q = qFromUI(P.rows, u)
  const T = fkChain(P.rows, q)[P.rows.length]
  return (
    <Lab
      title="Pick an arm and move its joints"
      cam={{ dist: 5.5, az: -55, el: 22, target: [0, 0, 1] }}
      readout={`${dhTableTex(P.rows)}\\qquad {}^{0}_{${P.rows.length}}T=${T4tex(T)}`}
      controls={
        <>
          <Choice
            label="Robot"
            value={key}
            options={KEYS.map((k) => [k, PRESETS[k].title] as [PresetKey, string])}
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
      <Arm rows={P.rows} q={q} frameLen={0.3} linkR={0.05} />
    </Lab>
  )
}
