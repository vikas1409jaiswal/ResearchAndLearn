import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Path, Pt } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { type Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { orbit } from '../lib/particle'
import { Vector } from './Vector'

export default function L18Orbit() {
  const [v, set] = useVals({ a: 4, e: 0.6, i: 25, mu: 20 })
  const tilt = (v.i * Math.PI) / 180
  // The orbit plane is turned about the x axis
  const turn = (p: Vec3): Vec3 => [p[0], p[1] * Math.cos(tilt), p[1] * Math.sin(tilt)]
  const period = orbit(v.a, v.e, v.mu, 0).period
  const at = (t: number) => turn(orbit(v.a, v.e, v.mu, t).p)
  const clock = useClock(period)
  const now = orbit(v.a, v.e, v.mu, clock.t)
  const eighth = period / 8
  // The area swept in an eighth of a period, drawn as a fan of radius lines
  const sweep = (from: number) => lin(from, from + eighth, 24).map((t) => [[0, 0, 0] as Vec3, at(t)])
  const rate = Math.sqrt(v.mu * v.a * (1 - v.e * v.e)) / 2
  return (
    <Lab
      title="An orbit under an inverse-square force"
      sub="equal times sweep equal areas"
      cam={{ az: -75, el: 45, dist: 14, target: [-1.5, 0, 0] }}
      readout={`r=${fmt(Math.hypot(...now.p))}\\quad v=${fmt(Math.hypot(...now.v))}\\quad T=${fmt(period)}\\quad \\dfrac{dA}{dt}=${fmt(rate)}\\quad \\text{swept in }T/8=${fmt(rate * eighth)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label="a"
            name="semi-major axis"
            def="Half the longest width of the ellipse. It alone fixes the period."
            min={2}
            max={5}
            step={0.25}
          />
          <Sl
            v={v}
            set={set}
            k="e"
            label="e"
            name="eccentricity"
            def="Zero is a circle; near one the ellipse is long and thin."
            min={0}
            max={0.85}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="i"
            label="i"
            name="tilt of the orbit plane"
            def="The motion stays in one plane, whatever its tilt."
            min={0}
            max={60}
            step={5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="mu"
            label="\mu"
            name="strength of the attraction"
            def="Gravitational constant times the central mass."
            min={5}
            max={60}
            step={5}
          />
          <ClockControls clock={clock} />
          <Note>
            Green and red: the areas swept in an eighth of the period, near the closest and the farthest
            point. They are equal.
          </Note>
        </>
      }
    >
      <Path points={lin(0, period, 200).map(at)} color="#8ea2c8" />
      {sweep(-eighth / 2).map((p, k) => (
        <Path key={k} points={p} color="#3ddc84" width={1} />
      ))}
      {sweep(period / 2 - eighth / 2).map((p, k) => (
        <Path key={k} points={p} color="#ff5560" width={1} />
      ))}
      <Pt p={[0, 0, 0]} r={0.28} color="#ffd166" />
      <Label position={[0, 0, 0.5]}>focus</Label>
      <Path points={[[0, 0, 0], turn(now.p)]} width={2} />
      <Pt p={turn(now.p)} r={0.16} color="#5b8cff" />
      <Vector at={turn(now.p)} v={turn(now.v)} color="#5b8cff" per={0.35} label="v" />
    </Lab>
  )
}
