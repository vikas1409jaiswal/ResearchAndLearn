import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Path, Pt, Seg } from '@shared/three/parts/basic'
import { type Vec3 } from '@shared/three/math/vec'
import { Label } from '@shared/three/parts/text'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { foucault, seenFrom } from '../lib/rigid'

const DISC = 4
const LENGTH = 5

export default function L19Rotating() {
  const [v, set] = useVals({ scene: 'table' as 'table' | 'pendulum', W: 0.8, u: 1.5, lat: 50, E: 0.3 })
  const table = v.scene === 'table'
  const clock = useClock(table ? DISC / v.u : 40)
  const t = clock.t
  // Turntable: the particle crosses the disc in a straight line, seen from the ground
  const q = v.W * t
  const ground = (s: number): Vec3 => [v.u * s, 0, 0.15]
  const painted = lin(0, t, 80).map((s) => seenFrom(seenFrom(ground(s), v.W * s), -q))
  // Pendulum: the floor turns about the vertical at E sin(latitude)
  const spin = v.E * Math.sin((v.lat * Math.PI) / 180)
  const w0 = Math.sqrt(9.81 / LENGTH)
  const bob = (s: number): Vec3 => {
    const [x, y] = foucault(s, 2.5, w0, spin)
    return [x, y, 0.3 + (x * x + y * y) / (2 * LENGTH)]
  }
  const trail = lin(0, t, Math.max(2, Math.round(t * 20))).map(bob)
  return (
    <Lab
      title={table ? 'A particle crossing a turntable' : 'A Foucault pendulum'}
      sub={
        table
          ? 'straight for the ground, curved for the turntable'
          : 'the plane of swing turns relative to the floor'
      }
      cam={{ az: -90, el: 55, dist: 13 }}
      readout={
        table
          ? `2\\Omega v_{rel}=${fmt(2 * Math.abs(v.W) * v.u * Math.hypot(1, v.W * t))}\\ \\text{m/s}^2\\ \\text{(Coriolis)}\\quad r=${fmt(v.u * t)}\\ \\text{m}\\quad \\Omega^2r=${fmt(v.W * v.W * v.u * t)}\\ \\text{m/s}^2`
          : `\\Omega_z=\\Omega_E\\sin\\lambda=${fmt(spin, 3)}\\ \\text{rad/s}\\quad \\text{one full turn in }${spin > 1e-9 ? fmt((2 * Math.PI) / spin, 1) : '\\infty'}\\ \\text{s}`
      }
      controls={
        <>
          <Choice
            label="Experiment"
            value={v.scene}
            options={[
              ['table', 'particle on a turntable'],
              ['pendulum', 'Foucault pendulum'],
            ]}
            onChange={(s) => set('scene', s)}
          />
          {table ? (
            <>
              <Sl
                v={v}
                set={set}
                k="W"
                label="\Omega"
                name="turning rate of the table"
                def="Counter-clockwise seen from above."
                min={-2}
                max={2}
                step={0.1}
                unit=" rad/s"
              />
              <Sl
                v={v}
                set={set}
                k="u"
                label="u"
                name="speed over the ground"
                def="The particle slides without friction from the centre."
                min={0.5}
                max={3}
                step={0.1}
                unit=" m/s"
              />
            </>
          ) : (
            <>
              <Sl
                v={v}
                set={set}
                k="lat"
                label="\lambda"
                name="latitude"
                def="Only the part of the Earth’s spin about the local vertical turns the swing."
                min={0}
                max={90}
                step={5}
                unit="°"
              />
              <Sl
                v={v}
                set={set}
                k="E"
                label="\Omega_E"
                name="spin of the planet"
                def="Hugely exaggerated: the Earth turns at 0.0000729 rad/s."
                min={0}
                max={0.5}
                step={0.02}
                unit=" rad/s"
              />
            </>
          )}
          <ClockControls clock={clock} />
          <Note>
            {table
              ? 'Dashed: the path over the ground. Red: the trace the particle paints on the turning table.'
              : 'Red: the path of the bob over the floor. It is released from rest to one side.'}
          </Note>
        </>
      }
    >
      {table ? (
        <group>
          <group rotation={[0, 0, q]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.05]}>
              <cylinderGeometry args={[DISC, DISC, 0.1, 64]} />
              <meshLambertMaterial color="#56648a" />
            </mesh>
            {lin(0, 2 * Math.PI, 8).map((a, i) => (
              <Seg
                key={i}
                a={[0, 0, 0.02]}
                b={[DISC * Math.cos(a), DISC * Math.sin(a), 0.02]}
                r={0.015}
                color="#8ea2c8"
              />
            ))}
          </group>
          <Path points={[ground(0), ground(DISC / v.u)]} dashed />
          {t > 0 && <Path points={painted} color="#ff5560" width={3} />}
          <Pt p={ground(t)} r={0.18} color="#ffd166" />
          <Label position={[DISC + 0.5, 0, 0.15]}>ground path</Label>
        </group>
      ) : (
        <group>
          <Seg a={[0, 0, LENGTH + 0.3]} b={bob(t)} r={0.02} color="#e6e8ec" />
          <Pt p={[0, 0, LENGTH + 0.3]} r={0.1} />
          <Pt p={bob(t)} r={0.25} color="#ffd166" />
          <Label position={[0, 0, LENGTH + 0.75]}>pivot</Label>
          {trail.length > 1 && <Path points={trail.map(([x, y]): Vec3 => [x, y, 0.02])} color="#ff5560" />}
        </group>
      )}
    </Lab>
  )
}
