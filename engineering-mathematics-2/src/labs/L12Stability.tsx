import { Line } from '@react-three/drei'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { colorMap } from '@shared/three/math/color'
import { contour } from '@shared/three/math/surface'
import { Path, Pt, Seg, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { cabs } from '@shared/numeric'
import { fmt, useVals } from '@shared/vals'
import { amplification, type Integrator } from '../lib/integrators'
import { ColorSurface } from './ColorSurface'

const HEIGHT = 0.8 // scene units for |R| = 1
const CAP = 2

export default function L12Stability() {
  const [v, set] = useVals({ method: 'euler' as Integrator, h: 0.15, re: -10, im: 0 })
  const R = amplification[v.method]
  const size = (x: number, y: number) => Math.min(CAP, cabs(R([x, y])))
  // Blue to green inside the stability region, orange outside it
  const colour = (x: number, y: number): [number, number, number] =>
    size(x, y) <= 1 ? colorMap(0.3 + 0.45 * size(x, y)) : [0.85, 0.45, 0.2]
  const z: [number, number] = [v.h * v.re, v.h * v.im]
  const grow = cabs(R(z))
  // Where |R| = 1: the boundary of the stability region, different for each method
  const outline = contour((x, y) => cabs(R([x, y])), [-4, 4], [-4, 4], 120, 1)
    .flat()
    .map(([x, y]): Vec3 => [x, y, HEIGHT + 0.02])
  const inView = Math.abs(z[0]) <= 4 && Math.abs(z[1]) <= 4
  return (
    <Lab
      title="Where a step is stable"
      sub="height is |R(hλ)| for y' = λy"
      cam={{ az: -70, el: 40, dist: 13, target: [-0.5, 0, 0.5] }}
      readout={`z=h\\lambda=(${fmt(z[0])},\\ ${fmt(z[1])})\\qquad |R(z)|=${fmt(grow, 3)}\\qquad \\text{${grow <= 1 ? 'the computed solution does not grow' : 'the computed solution grows'}}`}
      controls={
        <>
          <Choice
            label="Method"
            value={v.method}
            options={[
              ['euler', 'explicit Euler'],
              ['rk2', 'Runge–Kutta, order 2'],
              ['rk4', 'Runge–Kutta, order 4'],
              ['backward', 'backward Euler'],
              ['trapezoid', 'trapezoidal rule'],
            ]}
            onChange={(m) => set('method', m)}
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label="h"
            name="step size"
            def="The time advanced in one step."
            min={0.01}
            max={0.4}
            step={0.01}
          />
          <Sl
            v={v}
            set={set}
            k="re"
            label="\mathrm{Re}\,\lambda"
            name="rate of decay"
            def="Negative for a solution that dies away. A large negative value makes a problem stiff."
            min={-20}
            max={2}
            step={0.5}
          />
          <Sl
            v={v}
            set={set}
            k="im"
            label="\mathrm{Im}\,\lambda"
            name="angular frequency"
            def="Not zero for a solution that oscillates."
            min={-10}
            max={10}
            step={0.5}
          />
          <Note>
            The white outline is the level |R| = 1. Orange: unstable. The yellow ball is hλ for your values.
          </Note>
        </>
      }
    >
      <ColorSurface
        id={v.method}
        height={(x, y) => HEIGHT * size(x, y)}
        color={colour}
        x={[-4, 4]}
        y={[-4, 4]}
        n={120}
      />
      <Path
        points={[
          [-4, 0, HEIGHT * CAP + 0.05],
          [4, 0, HEIGHT * CAP + 0.05],
        ]}
        color="#8ea2c8"
        width={1}
      />
      <Line segments points={outline} color="#ffffff" lineWidth={2} />
      {inView && (
        <>
          <Seg a={[z[0], z[1], 0]} b={[z[0], z[1], HEIGHT * size(...z) + 0.5]} r={0.02} color="#ffd166" />
          <Pt p={[z[0], z[1], HEIGHT * size(...z) + 0.5]} r={0.12} color="#ffd166" />
        </>
      )}
      <Label position={[4.4, 0, 0]}>Re hλ</Label>
      <Label position={[0, 4.4, 0]}>Im hλ</Label>
    </Lab>
  )
}
