import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Seg } from '@shared/three/parts/basic'
import { colorMap } from '@shared/three/math/color'
import { type Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { beltRatio } from '../lib/statics'
import { Vector } from './Vector'

const RADIUS = 1.2
const css = (t: number) =>
  `rgb(${colorMap(t)
    .map((c) => Math.round(c * 255))
    .join(',')})`

export default function L09Belt() {
  const [v, set] = useVals({ mu: 0.3, turns: 0.5, T2: 100, belt: 'flat' as 'flat' | 'vee' })
  const beta = 2 * Math.PI * v.turns
  const groove = v.belt === 'flat' ? Math.PI : (40 * Math.PI) / 180
  const ratio = beltRatio(v.mu, beta, groove)
  const climb = 0.35 // rise of the rope along the drum for each turn
  const at = (t: number): Vec3 => [
    RADIUS * Math.cos(t + Math.PI),
    RADIUS * Math.sin(t + Math.PI),
    (climb * t) / (2 * Math.PI),
  ]
  const n = Math.max(12, Math.round(v.turns * 60))
  const path = lin(0, beta, n + 1)
  // Colour and thickness follow the tension, from T2 at the start to T1 at the end
  const level = (t: number) => (ratio > 1 ? (beltRatio(v.mu, t, groove) - 1) / (ratio - 1) : 0)
  const tangent = (t: number): Vec3 => [Math.sin(t), -Math.cos(t), climb / (2 * Math.PI * RADIUS)]
  const start = tangent(0),
    end = tangent(beta)
  return (
    <Lab
      title="A rope round a drum"
      sub="the tension grows exponentially with the angle of wrap"
      cam={{ az: -55, el: 35, dist: 10, target: [0, 0, 0.4] }}
      readout={`\\beta=${fmt(beta)}\\ \\text{rad}\\quad \\dfrac{T_1}{T_2}=e^{${v.belt === 'flat' ? '\\mu\\beta' : '\\mu\\beta/\\sin(\\gamma/2)'}}=${fmt(ratio)}\\quad T_1=${fmt(ratio * v.T2, 0)}\\ \\text{N}`}
      controls={
        <>
          <Choice
            label="Belt"
            value={v.belt}
            options={[
              ['flat', 'flat belt or rope'],
              ['vee', 'V-belt, 40° groove'],
            ]}
            onChange={(b) => set('belt', b)}
          />
          <Sl
            v={v}
            set={set}
            k="mu"
            label="\mu"
            name="coefficient of friction"
            def="Between the rope and the drum."
            min={0}
            max={0.5}
            step={0.01}
          />
          <Sl
            v={v}
            set={set}
            k="turns"
            label="n"
            name="turns round the drum"
            def="The angle of wrap is 2π times this."
            min={0.25}
            max={3}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="T2"
            label="T_2"
            name="slack-side tension"
            def="The small force that holds the rope."
            min={10}
            max={500}
            step={10}
            unit=" N"
          />
          <Note>
            The rope is about to slip towards the T₁ side. Arrows show the two end tensions; the longer one is
            drawn no longer than three units.
          </Note>
        </>
      }
    >
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}>
        <cylinderGeometry args={[RADIUS - 0.08, RADIUS - 0.08, 1.8, 48]} />
        <meshLambertMaterial color="#56648a" transparent opacity={0.6} />
      </mesh>
      {path.slice(1).map((t, i) => (
        <Seg key={i} a={at(path[i])} b={at(t)} r={0.04 + 0.05 * level(t)} color={css(level(t))} />
      ))}
      <Vector at={at(0)} v={[-start[0], -start[1], -start[2]]} color="#3ddc84" per={1} label="T2" />
      <Vector at={at(beta)} v={end} color="#ff5560" per={Math.min(3, ratio)} label="T1" />
    </Lab>
  )
}
