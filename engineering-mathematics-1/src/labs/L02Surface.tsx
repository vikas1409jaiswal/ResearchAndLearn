import { Line } from '@react-three/drei'
import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Arrow, Axes, Path, Pt, type Vec3 } from '@shared/three/parts/basic'
import { Surface } from '@shared/three/parts/Surface'
import { fmt, lin, useVals } from '@shared/vals'
import { classify, gradient, onCircle, value } from '../lib/surfaces'

const HEIGHT = 0.25 // heights are drawn at this share of their size

export default function L02Surface() {
  const [v, set] = useVals({ a: 1, b: 0.5, c: 1, px: 1, py: -0.6, r: 1.4 })
  const form = { a: v.a, b: v.b, c: v.c }
  const at = (x: number, y: number): Vec3 => [x, y, HEIGHT * value(form, x, y)]
  const [gx, gy] = gradient(form, v.px, v.py)
  const slope = Math.hypot(gx, gy)
  const z = value(form, v.px, v.py)
  const plane = (x: number, y: number): Vec3 => [x, y, HEIGHT * (z + gx * (x - v.px) + gy * (y - v.py))]
  const steps = lin(-0.6, 0.6, 4)
  const grid = steps.flatMap((s) => [
    plane(v.px + s, v.py - 0.6),
    plane(v.px + s, v.py + 0.6),
    plane(v.px - 0.6, v.py + s),
    plane(v.px + 0.6, v.py + s),
  ])
  const { max, min, maxAt, minAt } = onCircle(form, v.r)
  const P = at(v.px, v.py)
  const kind = classify(form)
  return (
    <Lab
      title="A surface, its tangent plane and a constraint"
      sub="f = (ax² + 2bxy + cy²)/2 on the circle x² + y² = r²"
      cam={{ az: -60, el: 30, dist: 9, target: [0, 0, 0.3] }}
      readout={`\\nabla f=(${fmt(gx)},\\ ${fmt(gy)})\\quad D=ac-b^2=${fmt(v.a * v.c - v.b * v.b)}\\ \\text{(${kind})}\\quad f_{max}=${fmt(max)},\\ f_{min}=${fmt(min)}\\ \\text{on the circle}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label="a"
            name="curvature along x"
            def="The second derivative of f in x. Positive bends the surface upwards along x."
            min={-3}
            max={3}
            step={0.25}
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="twist"
            def="The mixed second derivative. A large twist makes a saddle even when a and c have the same sign."
            min={-3}
            max={3}
            step={0.25}
          />
          <Sl
            v={v}
            set={set}
            k="c"
            label="c"
            name="curvature along y"
            def="The second derivative of f in y."
            min={-3}
            max={3}
            step={0.25}
          />
          <Sl
            v={v}
            set={set}
            k="px"
            label="x_0"
            name="point, x"
            def="Where the tangent plane touches the surface, along x."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="py"
            label="y_0"
            name="point, y"
            def="Where the tangent plane touches the surface, along y."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="r"
            label="r"
            name="radius of the constraint circle"
            def="The point may only move on this circle. Lagrange's condition gives its highest and lowest places."
            min={0.5}
            max={2}
            step={0.1}
          />
          <Note>
            The yellow arrow is the gradient, drawn level: it points uphill. The white curve is the
            constraint. Red marks the largest value on it, blue the smallest. Heights are drawn at a quarter
            of their size.
          </Note>
        </>
      }
    >
      <Surface f={(x, y) => value(form, x, y)} x={[-2, 2]} y={[-2, 2]} zScale={HEIGHT} n={40} />
      <Line segments points={grid} color="#ffd166" lineWidth={1.5} />
      <Pt p={P} color="#ffd166" />
      {slope > 0.01 && (
        <group position={P}>
          <Arrow dir={[gx / slope, gy / slope, 0]} len={Math.min(1.5, 0.3 * slope)} color="#ffd166" />
        </group>
      )}
      <Path points={lin(0, 2 * Math.PI, 96).map((t) => at(v.r * Math.cos(t), v.r * Math.sin(t)))} width={3} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Pt p={at(s * v.r * maxAt[0], s * v.r * maxAt[1])} color="#ff5560" />
          <Pt p={at(s * v.r * minAt[0], s * v.r * minAt[1])} color="#5b8cff" />
        </group>
      ))}
      <Axes len={2.4} th={0.012} />
    </Lab>
  )
}
