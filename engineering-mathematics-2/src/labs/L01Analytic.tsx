import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { colorMap } from '@shared/three/math/color'
import { Axes, Pt, Seg } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { fmt, useVals } from '@shared/vals'
import { cauchyRiemann, FUNCTIONS, type Fn } from '../lib/complex'
import { cabs, carg, type Cx } from '@shared/numeric'
import { ColorSurface } from './ColorSurface'

const HEIGHT = 0.6 // scene units for |f| = 1

export default function L01Analytic() {
  const [v, set] = useVals({ fn: 'rational' as Fn, x: 0.8, y: 0.6, cap: 3 })
  const f = FUNCTIONS[v.fn]
  const size = (x: number, y: number) => Math.min(v.cap, cabs(f([x, y])))
  // The phase runs once round the colour map and back, so that it has no seam at ±π
  const colour = (x: number, y: number) => colorMap(1 - Math.abs(carg(f([x, y]))) / Math.PI)
  const z: Cx = [v.x, v.y]
  const w = f(z)
  const [r1, r2] = cauchyRiemann(f, z).map((x) => (Math.abs(x) < 1e-6 ? 0 : x))
  const top = HEIGHT * Math.min(v.cap, cabs(w))
  const finite = Number.isFinite(w[0])
  return (
    <Lab
      title="The size and phase of a complex function"
      sub="height is |f(z)|, colour is the phase"
      cam={{ az: -55, el: 35, dist: 10, target: [0, 0, 0.6] }}
      readout={
        finite
          ? `f(z)=${fmt(w[0])}${w[1] < 0 ? '-' : '+'}${fmt(Math.abs(w[1]))}i\\quad |f|=${fmt(cabs(w))}\\quad u_x-v_y=${fmt(r1, 3)}\\quad u_y+v_x=${fmt(r2, 3)}`
          : `\\text{this point is a pole}`
      }
      controls={
        <>
          <Choice
            label="Function"
            value={v.fn}
            options={[
              ['square', 'z²'],
              ['inverse', '1/z'],
              ['rational', '(z² − 1)/(z² + 1)'],
              ['exp', 'eᶻ'],
              ['sin', 'sin z'],
              ['conjugate', 'conjugate of z (not analytic)'],
            ]}
            onChange={(fn) => set('fn', fn)}
          />
          <Sl
            v={v}
            set={set}
            k="x"
            label="x"
            name="real part of the point"
            def="Where the value and the Cauchy–Riemann differences are read."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="y"
            label="y"
            name="imaginary part of the point"
            def="The other coordinate of the point z = x + iy."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="cap"
            label="M"
            name="height at which the surface is cut off"
            def="Values of |f| above M are drawn flat at M, so that a pole does not dwarf the rest."
            min={1}
            max={5}
            step={0.5}
          />
          <Note>
            Dark colour: f(z) points to the negative real axis. Light colour: f(z) is positive. Both
            Cauchy–Riemann differences are zero where f is analytic.
          </Note>
        </>
      }
    >
      <ColorSurface
        id={`${v.fn} ${v.cap}`}
        height={(x, y) => HEIGHT * size(x, y)}
        color={colour}
        x={[-2, 2]}
        y={[-2, 2]}
      />
      {finite && (
        <>
          <Seg a={[v.x, v.y, 0]} b={[v.x, v.y, top]} r={0.015} />
          <Pt p={[v.x, v.y, top]} color="#ffd166" />
        </>
      )}
      <Axes len={2.4} th={0.012} labels={false} />
      <Label position={[2.6, 0, 0]}>Re z</Label>
      <Label position={[0, 2.6, 0]}>Im z</Label>
    </Lab>
  )
}
