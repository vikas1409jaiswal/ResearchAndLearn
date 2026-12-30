import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Arrow, Axes, Path, Pt, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { fmt, lin, useVals } from '@shared/vals'
import { at, classify, type System } from '../lib/phase'

const END = 6 // seconds followed
const RISE = 0.4 // scene height of one second
const starts = Array.from({ length: 8 }, (_, i): [number, number] => [
  1.6 * Math.cos((i * Math.PI) / 4),
  1.6 * Math.sin((i * Math.PI) / 4),
])

/** One solution, stopped when it leaves the picture. */
function path(system: System, start: [number, number]): [number, number, number][] {
  const points: [number, number, number][] = []
  for (const t of lin(0, END, 150)) {
    const [x, y] = at(system, start, t)
    if (!(Math.abs(x) <= 3 && Math.abs(y) <= 3)) break
    points.push([x, y, t])
  }
  return points
}

export default function L09Phase() {
  const [v, set] = useVals({ a: -0.2, b: 1, c: -1, d: -0.4 })
  const system: System = [v.a, v.b, v.c, v.d]
  const trace = v.a + v.d,
    det = v.a * v.d - v.b * v.c
  const paths = starts.map((start) => path(system, start))
  return (
    <Lab
      title="Phase portrait of x′ = Ax"
      sub="floor: the phase plane; height: time"
      cam={{ az: -60, el: 42, dist: 11, target: [0, 0, 0.8] }}
      readout={`T=${fmt(trace)}\\quad\\Delta=${fmt(det)}\\quad T^2-4\\Delta=${fmt(trace * trace - 4 * det)}\\quad\\text{${classify(system)}}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label="a"
            name="x acting on x"
            def="Top left entry of the matrix: how the rate of x depends on x."
            min={-2}
            max={2}
            step={0.1}
            unit=" /s"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="y acting on x"
            def="Top right entry: how the rate of x depends on y."
            min={-2}
            max={2}
            step={0.1}
            unit=" /s"
          />
          <Sl
            v={v}
            set={set}
            k="c"
            label="c"
            name="x acting on y"
            def="Bottom left entry: how the rate of y depends on x."
            min={-2}
            max={2}
            step={0.1}
            unit=" /s"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label="d"
            name="y acting on y"
            def="Bottom right entry: how the rate of y depends on y."
            min={-2}
            max={2}
            step={0.1}
            unit=" /s"
          />
          <Note>
            White curves are the orbits on the floor, with an arrow for the direction of motion. Yellow curves
            are the same motions drawn upwards in time. All start on a circle.
          </Note>
        </>
      }
    >
      {paths.map((points, i) => {
        if (points.length < 2) return null
        const flat = points.map(([x, y]): Vec3 => [x, y, 0.01])
        const k = Math.min(10, points.length - 2)
        const step: Vec3 = [points[k + 1][0] - points[k][0], points[k + 1][1] - points[k][1], 0]
        const size = Math.hypot(step[0], step[1])
        return (
          <group key={i}>
            <Path points={flat} width={2} />
            <Path points={points.map(([x, y, t]): Vec3 => [x, y, t * RISE])} color="#ffd166" width={2} />
            <Pt p={flat[0]} r={0.06} color="#3ddc84" />
            {size > 1e-4 && (
              <group position={flat[k]}>
                <Arrow dir={[step[0] / size, step[1] / size, 0]} len={0.22} head={0.18} color="#ffffff" />
              </group>
            )}
          </group>
        )
      })}
      <Pt p={[0, 0, 0]} r={0.1} color="#ff5560" />
      <Label position={[0, 0, END * RISE + 0.3]}>t</Label>
      <Axes len={3.2} th={0.01} />
    </Lab>
  )
}
