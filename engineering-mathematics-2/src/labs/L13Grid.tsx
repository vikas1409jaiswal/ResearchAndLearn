import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { colorMap } from '@shared/three/math/color'
import { Path, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { fmt, useVals } from '@shared/vals'
import { march, worstGrowth, type Equation } from '../lib/pde'
import { ColorSurface } from './ColorSurface'

const POINTS = 30
const STEPS = 40
const WIDE = 5 // scene length of 0 ≤ x ≤ 1
const LONG = 5 // scene length of all the steps
const HIGH = 1.6 // scene height of u = 1
const CAP = 2 // larger values are drawn flat here

export default function L13Grid() {
  const [v, set] = useVals({ eq: 'heat' as Equation, r: 0.45 })
  const u = march(v.eq, v.r, POINTS, STEPS)
  const growth = worstGrowth(v.eq, v.r)
  const value = (j: number, n: number) => Math.max(-CAP, Math.min(CAP, u[n][j]))
  const nearest = (x: number, y: number): number =>
    value(Math.round((x / WIDE + 0.5) * POINTS), Math.round((y / LONG + 0.5) * STEPS))
  const largest = Math.max(...u[STEPS].map(Math.abs))
  const first = u[0].map((_, j): Vec3 => [(j / POINTS - 0.5) * WIDE, -LONG / 2, HIGH * value(j, 0) + 0.02])
  return (
    <Lab
      title="An explicit scheme, stable or not"
      sub="space across, time away from you"
      cam={{ az: -60, el: 30, dist: 11, target: [0, 0, 0.3] }}
      readout={`r=${fmt(v.r)}\\qquad \\max_\\theta|g|=${fmt(growth, 3)}\\qquad \\max_j|u_j^{${STEPS}}|=${fmt(largest, 3)}\\qquad \\text{${growth <= 1.0000001 ? 'stable' : 'unstable'}}`}
      controls={
        <>
          <Choice
            label="Equation"
            value={v.eq}
            options={[
              ['heat', 'heat: forward time, centred space'],
              ['advection', 'advection: upwind'],
            ]}
            onChange={(eq) => set('eq', eq)}
          />
          <Sl
            v={v}
            set={set}
            k="r"
            label="r"
            name="mesh ratio"
            def="αΔt/Δx² for heat, stable up to 0.5. The Courant number aΔt/Δx for advection, stable up to 1."
            min={0.1}
            max={1.2}
            step={0.01}
          />
          <Note>
            White: the starting hump. Heights beyond 2 are drawn flat. Try r just below and just above the
            limit.
          </Note>
        </>
      }
    >
      <ColorSurface
        id={`${v.eq} ${v.r}`}
        height={(x, y) => HIGH * nearest(x, y)}
        color={(x, y) => colorMap(0.35 + 0.6 * nearest(x, y))}
        x={[-WIDE / 2, WIDE / 2]}
        y={[-LONG / 2, LONG / 2]}
        n={120}
      />
      <Path points={first} width={3} />
      <Label position={[WIDE / 2 + 0.3, -LONG / 2, 0]}>x</Label>
      <Label position={[-WIDE / 2, LONG / 2 + 0.4, 0]}>time</Label>
    </Lab>
  )
}
