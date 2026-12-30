import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Path, Pt } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { type Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { envelope, flight } from '../lib/particle'
import { Vector } from './Vector'

const PER = 0.1 // scene units for 1 m
const G = 9.81

export default function L03Projectile() {
  const [v, set] = useVals({ v0: 30, el: 45, az: 0, wind: 8, k: 0.01 })
  const el = (v.el * Math.PI) / 180,
    az = (v.az * Math.PI) / 180
  const u: Vec3 = [
    v.v0 * Math.cos(el) * Math.cos(az),
    v.v0 * Math.cos(el) * Math.sin(az),
    v.v0 * Math.sin(el),
  ]
  const path = flight(u, v.k, [0, v.wind, 0], G)
  const ideal = flight(u, 0, [0, 0, 0], G)
  const end = path[path.length - 1],
    idealEnd = ideal[ideal.length - 1]
  const clock = useClock(end.t + 0.8)
  const now = path.find((s) => s.t >= clock.t) ?? end
  const draw = (p: Vec3): Vec3 => [p[0] * PER, p[1] * PER, p[2] * PER]
  const reach = (v.v0 * v.v0) / G
  // The envelope of the drag-free paths, in the vertical plane of the launch
  const limit = lin(0, reach, 60).map((x) => draw([x * Math.cos(az), x * Math.sin(az), envelope(x, v.v0, G)]))
  return (
    <Lab
      title="A projectile with drag and a side wind"
      sub="dashed: the parabola without air; faint: the limit of every parabola of this speed"
      cam={{ az: -70, el: 18, dist: 13, target: [4, 0, 1.5] }}
      readout={`T=${fmt(end.t)}\\ \\text{s}\\quad \\text{range}=${fmt(Math.hypot(end.p[0], end.p[1]), 1)}\\ \\text{m}\\quad \\text{drift}=${fmt(end.p[1] - idealEnd.p[1], 1)}\\ \\text{m}\\quad \\text{without air}=${fmt(Math.hypot(idealEnd.p[0], idealEnd.p[1]), 1)}\\ \\text{m}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="v0"
            label="v_0"
            name="launch speed"
            def="Speed on leaving the ground."
            min={5}
            max={40}
            step={1}
            unit=" m/s"
          />
          <Sl
            v={v}
            set={set}
            k="el"
            label="\theta"
            name="elevation"
            def="Angle of the launch velocity above the ground."
            min={5}
            max={85}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="az"
            label="\psi"
            name="heading"
            def="Direction of launch on the ground, from the x axis."
            min={-60}
            max={60}
            step={5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="wind"
            label="w"
            name="side wind"
            def="Wind along the y axis. It acts only through drag."
            min={-20}
            max={20}
            step={1}
            unit=" m/s"
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label="k"
            name="drag constant"
            def="Drag acceleration is k times the square of the air speed."
            min={0}
            max={0.05}
            step={0.001}
            unit=" 1/m"
          />
          <ClockControls clock={clock} />
          <Note>One grid square is 10 m. With k = 0 the wind has no effect at all.</Note>
        </>
      }
    >
      <Path points={limit} color="#56648a" width={2} />
      <Path points={ideal.map((s) => draw(s.p))} color="#8ea2c8" dashed />
      <Path points={path.map((s) => draw(s.p))} color="#5b8cff" width={3} />
      <Pt p={draw(now.p)} r={0.16} color="#ffd166" />
      <Vector at={draw(now.p)} v={now.v} color="#3ddc84" per={0.05} label="v" />
      <Pt p={[0, 0, 0]} r={0.1} />
      <Label position={[0, 0, -0.35]}>launch</Label>
    </Lab>
  )
}
