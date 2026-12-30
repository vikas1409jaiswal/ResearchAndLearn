import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { colorMap } from '@shared/three/math/color'
import { Axes, Path, Seg, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { fmt, lin, useVals } from '@shared/vals'
import { byResidues, circleIntegral, INTEGRANDS, samples, type Integrand } from '../lib/complex'
import { cabs, carg, type Cx } from '@shared/numeric'
import { ColorSurface } from './ColorSurface'

const HEIGHT = 0.4
const CAP = 5
const show = ([re, im]: Cx) =>
  `${fmt(Math.abs(re) < 0.005 ? 0 : re)}${im < -0.005 ? '-' : '+'}${fmt(Math.abs(im) < 0.005 ? 0 : Math.abs(im))}i`

export default function L02Contour() {
  const [v, set] = useVals({ fn: 'two-poles' as Integrand, cx: 0, cy: 1, r: 0.8 })
  const chosen = INTEGRANDS[v.fn]
  const size = (x: number, y: number) => HEIGHT * Math.min(CAP, cabs(chosen.f([x, y])))
  const exact = byResidues(chosen, [v.cx, v.cy], v.r)
  const sum = exact
    ? circleIntegral(chosen.f, [v.cx, v.cy], v.r, samples(chosen, [v.cx, v.cy], v.r))
    : undefined
  const around = (lift: (x: number, y: number) => number) =>
    lin(0, 2 * Math.PI, 160).map((t): Vec3 => {
      const x = v.cx + v.r * Math.cos(t),
        y = v.cy + v.r * Math.sin(t)
      return [x, y, lift(x, y)]
    })
  return (
    <Lab
      title="A contour round poles"
      sub="the integral depends only on the poles inside"
      cam={{ az: -70, el: 45, dist: 10, target: [0, 0, 0.5] }}
      readout={
        exact && sum
          ? `\\oint f\\,dz=${show(sum)}\\qquad 2\\pi i\\sum\\text{Res}=${show(exact)}`
          : `\\text{the circle runs through a pole: the integral does not exist}`
      }
      controls={
        <>
          <Choice
            label="Integrand"
            value={v.fn}
            options={[
              ['one-pole', '1/z'],
              ['two-poles', '1/(z² + 1)'],
              ['double-pole', 'eᶻ/z²'],
              ['entire', 'z² (no poles)'],
            ]}
            onChange={(fn) => set('fn', fn)}
          />
          <Sl
            v={v}
            set={set}
            k="cx"
            label="a"
            name="centre, real part"
            def="Where the centre of the circle lies along the real axis."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="cy"
            label="b"
            name="centre, imaginary part"
            def="Where the centre of the circle lies along the imaginary axis."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="r"
            label="r"
            name="radius"
            def="The radius of the circle, run once anticlockwise."
            min={0.2}
            max={2.5}
            step={0.1}
          />
          <Note>
            The first number is the integral added up along the circle. The second uses only the residues of
            the poles inside. The white ring lies in the plane, the yellow one on the surface of |f|.
          </Note>
        </>
      }
    >
      <ColorSurface
        id={v.fn}
        height={size}
        color={(x, y) => colorMap(1 - Math.abs(carg(chosen.f([x, y]))) / Math.PI)}
        x={[-2.5, 2.5]}
        y={[-2.5, 2.5]}
      />
      <Path points={around(() => 0.02)} width={3} />
      <Path points={around((x, y) => size(x, y) + 0.03)} color="#ffd166" width={4} />
      {chosen.poles.map((p) => (
        <Seg
          key={p.at.join()}
          a={[p.at[0], p.at[1], 0]}
          b={[p.at[0], p.at[1], HEIGHT * CAP + 0.4]}
          r={0.025}
          color="#ff5560"
        />
      ))}
      <Axes len={2.9} th={0.012} labels={false} />
      <Label position={[3.1, 0, 0]}>Re z</Label>
      <Label position={[0, 3.1, 0]}>Im z</Label>
    </Lab>
  )
}
