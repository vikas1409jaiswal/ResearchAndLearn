import { Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Arm, Label } from '../components/three'
import { usePresetArm } from '../lib/hooks'
import { fkChain, pos, qFromUI, type Vec3 } from '../lib/math'

const NAMES = ['Base / waist (joint 1)', 'Shoulder (joint 2)', 'Elbow (joint 3)', 'End-effector']

export default function L01Anatomy() {
  const { P, u, setOne } = usePresetArm('articulated')
  const q = qFromUI(P.rows, u)
  const Ts = fkChain(P.rows, q)
  return (
    <Lab
      title="Anatomy of an articulated arm"
      sub="move the joints to see the parts"
      cam={{ dist: 5.5, az: -55, el: 20, target: [0, 0, 1.3] }}
      controls={P.rows.map((r, i) => (
        <Slider
          key={i}
          label={`\\theta_${i + 1}`}
          value={u[i]}
          min={r.lo}
          max={r.hi}
          onChange={(x) => setOne(i, x)}
        />
      ))}
    >
      <mesh position={[0, 0, 0.07]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.45, 0.55, 0.15, 24]} />
        <meshLambertMaterial color="#555f70" />
      </mesh>
      <Arm rows={P.rows} q={q} frameLen={0.3} linkR={0.07} />
      {NAMES.map((t, i) => {
        const p = i === 0 ? ([0, 0, 0.05] as Vec3) : pos(Ts[i])
        return (
          <Label key={t} position={[p[0], p[1], p[2] + 0.45]}>
            <span style={{ color: '#ffe9a8', fontSize: 14 }}>{t}</span>
          </Label>
        )
      })}
    </Lab>
  )
}
