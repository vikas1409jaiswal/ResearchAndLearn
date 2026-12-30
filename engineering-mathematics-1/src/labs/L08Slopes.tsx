import { Line } from '@react-three/drei'
import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Path, type Vec3 } from '@shared/three/parts/basic'
import { Surface } from '@shared/three/parts/Surface'
import { Label } from '@shared/three/parts/text'
import { fmt, lin, useVals } from '@shared/vals'
import { exact, slope } from '../lib/ode'

const END = 6 // seconds shown
const WALL = 2.6 // where the slope field stands
const clip = (y: number) => Math.max(-3, Math.min(3, y))

export default function L08Slopes() {
  const [v, set] = useVals({ a: 1, b: 1, w: 2, y0: 1.5 })
  const eq = { a: v.a, b: v.b, w: v.w }
  // The scene's x axis is time, its y axis the initial value, its height the solution
  const x = (t: number) => t - END / 2
  const height = (px: number, py: number) => clip(exact(eq, py, px + END / 2))
  const dashes: Vec3[] = []
  for (const t of lin(0, END, 15))
    for (const y of lin(-2.5, 2.5, 10)) {
      const m = slope(eq, t, y),
        half = 0.13 / Math.hypot(1, m)
      dashes.push([x(t - half), WALL, y - m * half], [x(t + half), WALL, y + m * half])
    }
  const curve = (depth: number): Vec3[] =>
    lin(0, END, 120).map((t) => [x(t), depth, clip(exact(eq, v.y0, t))])
  return (
    <Lab
      title="Slope field and the surface of all solutions"
      sub="y′ = −a y + b cos ωt,  y(0) = y₀"
      cam={{ az: -65, el: 22, dist: 11, target: [0, 0, 0] }}
      readout={`y(0)=${fmt(v.y0, 1)}\\qquad y(3)=${fmt(exact(eq, v.y0, 3))}\\qquad y(6)=${fmt(exact(eq, v.y0, END))}\\qquad \\text{slope at }t=0:\\ ${fmt(slope(eq, 0, v.y0))}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label="a"
            name="damping rate"
            def="How strongly the solution is pulled back to zero. Its inverse is the time over which the start is forgotten."
            min={0}
            max={3}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="forcing size"
            def="Height of the oscillating input that drives the equation."
            min={0}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="w"
            label="\omega"
            name="forcing frequency"
            def="Angular frequency of the input, in radians per second."
            min={0}
            max={5}
            step={0.1}
            unit=" rad/s"
          />
          <Sl
            v={v}
            set={set}
            k="y0"
            label="y_0"
            name="initial value"
            def="The value at time 0. It picks one curve out of the surface."
            min={-2}
            max={2}
            step={0.1}
          />
          <Note>
            Time runs along x, the initial value along y, the solution upwards. The dashes on the back wall
            are the slope field: the yellow curve, projected there, follows them. Values are clipped at ±3.
          </Note>
        </>
      }
    >
      <Surface f={height} x={[x(0), x(END)]} y={[-2, 2]} n={40} levels={6} />
      <Line segments points={dashes} color="#c8d4ee" lineWidth={1.5} />
      <Path points={curve(v.y0)} color="#ffd166" width={4} />
      <Path points={curve(WALL)} color="#ffd166" width={3} />
      <Label position={[END / 2 + 0.3, WALL, 0]}>t</Label>
      <Label position={[x(0) - 0.3, 2, 0]}>y₀</Label>
      <Axes len={1} th={0.012} labels={false} />
    </Lab>
  )
}
