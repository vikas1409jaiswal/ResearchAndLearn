import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Path, type Vec3 } from '@shared/three/parts/basic'
import { Surface } from '@shared/three/parts/Surface'
import { Label } from '@shared/three/parts/text'
import { fmt, useVals } from '@shared/vals'
import { density, given } from '../lib/probability'

const HEIGHT = 8 // scene units for a density of 1

export default function L05Joint() {
  const [v, set] = useVals({ sx: 1, sy: 1, rho: 0.6, x0: 1 })
  const law = { sx: v.sx, sy: v.sy, rho: v.rho }
  const slice = given(law, v.x0)
  const reach = Math.min(3, 3 / Math.abs((v.rho * v.sy) / v.sx))
  const ridge: Vec3[] = [
    [-reach, given(law, -reach).mean, 0.02],
    [reach, given(law, reach).mean, 0.02],
  ]
  return (
    <Lab
      title="A joint density and one slice of it"
      sub="two normal variables with correlation ρ"
      cam={{ az: -55, el: 32, dist: 11, target: [0, 0, 0.4] }}
      readout={`\\mathrm{Cov}=\\rho\\sigma_X\\sigma_Y=${fmt(v.rho * v.sx * v.sy)}\\qquad E[Y\\mid X=${fmt(v.x0)}]=${fmt(slice.mean)}\\qquad \\sigma_{Y\\mid X}=${fmt(slice.sd)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="sx"
            label="\sigma_X"
            name="standard deviation of X"
            def="How widely X spreads about its mean, 0."
            min={0.6}
            max={1.5}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="sy"
            label="\sigma_Y"
            name="standard deviation of Y"
            def="How widely Y spreads about its mean, 0."
            min={0.6}
            max={1.5}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="rho"
            label="\rho"
            name="correlation coefficient"
            def="The covariance divided by both standard deviations. It measures how closely the two move along a line."
            min={-0.9}
            max={0.9}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="x0"
            label="x_0"
            name="known value of X"
            def="Where the surface is cut. The red curve, divided by its area, is the density of Y given this value."
            min={-2.5}
            max={2.5}
            step={0.1}
          />
          <Note>
            Red: the slice at X = x₀. White: the line of conditional means. Heights are drawn eight times
            their size.
          </Note>
        </>
      }
    >
      <Surface
        f={(x, y) => density(law, x, y)}
        x={[-3, 3]}
        y={[-3, 3]}
        zScale={HEIGHT}
        n={60}
        levels={6}
        cut={{ axis: 'x', at: v.x0 }}
      />
      <Path points={ridge} width={3} />
      <Axes len={3.3} th={0.012} labels={false} />
      <Label position={[3.5, 0, 0]}>X</Label>
      <Label position={[0, 3.5, 0]}>Y</Label>
    </Lab>
  )
}
