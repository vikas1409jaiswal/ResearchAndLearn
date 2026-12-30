import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Path, Pt } from '@shared/three/parts/basic'
import { add, scale, type Vec3 } from '@shared/three/math/vec'
import { Label } from '@shared/three/parts/text'
import { useClock } from '@shared/three/useClock'
import { fmt, useVals } from '@shared/vals'
import { impact } from '../lib/particle'
import { dot } from '../lib/statics'
import { Vector } from './Vector'

const RADIUS = 0.5
const HIT = 2 // the moment of contact, s

export default function L12Impact() {
  const [v, set] = useVals({ m1: 2, m2: 1, u1: 2, u2: -1, off: 0.5, az: 30, e: 0.8 })
  const az = (v.az * Math.PI) / 180
  // Line of centres at contact: tilted away from the direction of approach by the offset
  const n: Vec3 = [Math.sqrt(1 - v.off ** 2), v.off * Math.cos(az), v.off * Math.sin(az)]
  const before: [Vec3, Vec3] = [
    [v.u1, 0, 0],
    [v.u2, 0, 0],
  ]
  const after = impact(v.m1, v.m2, before[0], before[1], n, v.e)
  const touch: [Vec3, Vec3] = [scale(n, -RADIUS), scale(n, RADIUS)]
  const at = (i: 0 | 1, t: number) => add(touch[i], scale(t < HIT ? before[i] : after[i], t - HIT))
  const clock = useClock(2 * HIT)
  const energy = (w: [Vec3, Vec3]) => (v.m1 * dot(w[0], w[0]) + v.m2 * dot(w[1], w[1])) / 2
  const speed = (w: Vec3) => fmt(Math.hypot(...w))
  return (
    <Lab
      title="Oblique impact of two smooth spheres"
      sub="only the velocity components along the line of centres change"
      cam={{ az: -75, el: 30, dist: 12 }}
      readout={`v_1'=${speed(after[0])},\\ v_2'=${speed(after[1])}\\ \\text{m/s}\\quad \\text{energy }${fmt(energy(before))}\\to${fmt(energy(after))}\\ \\text{J}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="m1"
            label="m_1"
            name="mass of the blue sphere"
            def="The sphere coming from the left."
            min={0.5}
            max={5}
            step={0.5}
            unit=" kg"
          />
          <Sl
            v={v}
            set={set}
            k="m2"
            label="m_2"
            name="mass of the orange sphere"
            def="The sphere coming from the right."
            min={0.5}
            max={5}
            step={0.5}
            unit=" kg"
          />
          <Sl
            v={v}
            set={set}
            k="u1"
            label="u_1"
            name="speed of the blue sphere"
            def="Along the x axis before impact."
            min={0.5}
            max={3}
            step={0.25}
            unit=" m/s"
          />
          <Sl
            v={v}
            set={set}
            k="u2"
            label="u_2"
            name="velocity of the orange sphere"
            def="Along the x axis before impact; negative is towards the blue one."
            min={-3}
            max={0}
            step={0.25}
            unit=" m/s"
          />
          <Sl
            v={v}
            set={set}
            k="off"
            label="f"
            name="offset"
            def="Distance between the two paths, as a share of the sum of the radii. Zero is head on."
            min={0}
            max={0.95}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="az"
            label="\phi"
            name="direction of the offset"
            def="Turns the plane of the collision round the x axis."
            min={0}
            max={360}
            step={15}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="e"
            label="e"
            name="coefficient of restitution"
            def="Speed of separation over speed of approach, along the line of centres."
            min={0}
            max={1}
            step={0.05}
          />
          <ClockControls clock={clock} />
          <Note>White: the line of centres at contact. Momentum is conserved in all three directions.</Note>
        </>
      }
    >
      {([0, 1] as const).map((i) => (
        <group key={i}>
          <Label position={add(at(i, clock.t), [0, 0, RADIUS + 0.35])}>{i + 1}</Label>
          <mesh position={at(i, clock.t)}>
            <sphereGeometry args={[RADIUS, 32, 24]} />
            <meshLambertMaterial color={i ? '#ff9f43' : '#5b8cff'} />
          </mesh>
          <Path points={[at(i, 0), touch[i], at(i, 2 * HIT)]} color={i ? '#ff9f43' : '#5b8cff'} dashed />
          <Vector at={at(i, clock.t)} v={clock.t < HIT ? before[i] : after[i]} color="#3ddc84" per={0.6} />
        </group>
      ))}
      <Path points={[scale(n, -2), scale(n, 2)]} width={2} />
      <Pt p={[0, 0, 0]} r={0.07} color="#ff5560" />
    </Lab>
  )
}
