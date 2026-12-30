import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Box, Seg } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { type Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, useVals } from '@shared/vals'
import { roll } from '../lib/rigid'

const LENGTH = 7
const R = 0.45
const BODIES = [
  { name: 'sphere', shape: 0.4, y: -2.1, colour: '#3ddc84' },
  { name: 'cylinder', shape: 0.5, y: -0.7, colour: '#ffb347' },
  { name: 'hoop', shape: 1, y: 0.7, colour: '#ff5560' },
  { name: 'sliding block', shape: 0, y: 2.1, colour: '#5b8cff' },
]

export default function L14Rolling() {
  const [v, set] = useVals({ th: 20, mu: 0.4 })
  const th = (v.th * Math.PI) / 180
  // The block is frictionless, for comparison
  const motion = BODIES.map((b) =>
    b.shape ? roll(b.shape, v.mu, th, 9.81) : { a: 9.81 * Math.sin(th), spin: 0, slips: false, muNeeded: 0 },
  )
  const slowest = Math.min(...motion.map((m) => m.a))
  const clock = useClock(Math.min(6, Math.sqrt((2 * LENGTH) / slowest)) + 0.5)
  return (
    <Lab
      title="A race down an incline"
      sub="the body that keeps the least energy in spin wins"
      cam={{ az: -65, el: 25, dist: 13, target: [0, 0, 1] }}
      readout={
        BODIES.map(
          (b, i) => `a_{\\text{${b.name}}}=${fmt(motion[i].a)}${motion[i].slips ? '\\ \\text{(slips)}' : ''}`,
        ).join('\\quad ') + '\\ \\text{m/s}^2'
      }
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="th"
            label="\theta"
            name="incline angle"
            def="Angle of the plane to the horizontal."
            min={5}
            max={55}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="mu"
            label="\mu"
            name="friction coefficient"
            def="If rolling needs more than this, the body slips as it turns."
            min={0}
            max={0.8}
            step={0.01}
          />
          <ClockControls clock={clock} />
          <Note>Mass and radius do not appear. The block has no friction at all, as the yardstick.</Note>
        </>
      }
    >
      <group rotation={[0, th, 0]} position={[0, 0, (LENGTH / 2 + 0.5) * Math.sin(th) + 0.1]}>
        <Box size={[LENGTH + 1, 5.6, 0.1]} position={[0, 0, -0.06]} color="#56648a" />
        {BODIES.map((b, i) => {
          const d = Math.min(LENGTH, (motion[i].a * clock.t ** 2) / 2)
          // Rotation follows the spin, which differs from a/R while slipping
          const turn =
            d < LENGTH
              ? (motion[i].spin * clock.t ** 2) / (2 * R)
              : (LENGTH * motion[i].spin) / (motion[i].a * R)
          const at: Vec3 = [-LENGTH / 2 + d, b.y, R]
          const spoke = (a: number): Vec3 => [at[0] + R * Math.cos(a), b.y, R - R * Math.sin(a)]
          return (
            <group key={b.name}>
              <Label position={[-LENGTH / 2 - 0.9, b.y, R]}>{b.name}</Label>
              {!b.shape && <Box size={[2 * R, 2 * R, 2 * R]} position={at} color={b.colour} />}
              {b.shape === 0.4 && (
                <mesh position={at}>
                  <sphereGeometry args={[R, 24, 16]} />
                  <meshLambertMaterial color={b.colour} transparent opacity={0.6} />
                </mesh>
              )}
              {b.shape === 0.5 && (
                <mesh position={at}>
                  <cylinderGeometry args={[R, R, 0.8, 32]} />
                  <meshLambertMaterial color={b.colour} />
                </mesh>
              )}
              {b.shape === 1 && (
                <mesh position={at} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[R - 0.06, 0.07, 12, 40]} />
                  <meshLambertMaterial color={b.colour} />
                </mesh>
              )}
              {b.shape > 0 && (
                <group>
                  <Seg a={spoke(turn)} b={spoke(turn + Math.PI)} r={0.05} color="#e6e8ec" />
                </group>
              )}
            </group>
          )
        })}
      </group>
    </Lab>
  )
}
