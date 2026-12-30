import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { cssColor, share } from '@shared/three/math/color'
import { Body, type Solid } from '@shared/three/parts/Body'
import { Dimension, Legend } from '@shared/three/parts/text'
import { fmt, lin, useVals } from '@shared/vals'
import { criticalRadius, heatLoss, temperatureAt } from '../lib/radial'

const S = 40 // scene units per metre of radius
const LENGTH = 1.4 // drawn length of pipe
const RINGS = 16 // rings the insulation is drawn in, each in the colour of its mid-radius temperature

export default function L07Radial() {
  const [v, set] = useVals({ r1: 10, r2: 20, k: 0.15, h: 10, dT: 60 })
  const R1 = v.r1 / 1000,
    r2 = Math.max(v.r2, v.r1) / 1000,
    rc = criticalRadius('cylinder', v.k, v.h)
  const q = (r: number) => heatLoss({ shape: 'cylinder', r1: R1, r2: r, k: v.k, h: v.h, dT: v.dT })
  const qb = q(R1),
    qi = q(r2)
  const layer = { r1: R1, r2, k: v.k, h: v.h, dT: v.dT }
  const outside = temperatureAt(layer, r2)
  const colour = (T: number) => cssColor(share(T, 0, v.dT))
  const thickness = (r2 - R1) / RINGS
  const solids: Solid[] = [
    // The pipe wall, at the temperature of its surface
    { shape: 'tube', rIn: 0.8 * R1 * S, rOut: R1 * S, length: LENGTH + 0.1, color: colour(v.dT) },
    ...(r2 > R1 ? Array.from({ length: RINGS }, (_, i) => i) : []).map((i): Solid => ({
      shape: 'tube',
      rIn: (R1 + i * thickness) * S,
      rOut: (R1 + (i + 1) * thickness) * S,
      length: LENGTH,
      color: colour(temperatureAt(layer, R1 + (i + 0.5) * thickness)),
    })),
  ]
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const rs = lin(v.r1, 80, 120)
    plots(g, W, H, [
      {
        curves: [{ x: rs, y: rs.map((r) => q(r / 1000)), color: C.orange, label: 'q′(r₂)' }],
        opts: {
          xlabel: 'insulation outer radius r₂ [mm]',
          ylabel: 'heat loss per metre [W/m]',
          xr: [v.r1, 80],
          yr: [0, Math.max(qb, q(rc > R1 ? rc : R1)) * 1.3],
        },
        mark: [r2 * 1000, qi],
      },
    ])
  }
  return (
    <LabSplit
      title="Radial conduction and the critical radius"
      sub="insulating a pipe can increase heat loss when the radius is small"
      cam={{ dist: 7, az: -75, el: 48, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      overlay={<Legend title="temperature above the air" min={0} max={v.dT} unit="K" />}
      readout={`${v.r2 < v.r1 ? '\\text{no insulation } (r_2\\lt r_1)\\quad ' : ''}r_c=\\dfrac kh=${fmt(rc * 1000, 1)}\\ \\text{mm}\\quad q'_{bare}=${fmt(qb, 1)}\\ \\text{W/m}\\quad q'(r_2)=\\dfrac{2\\pi\\Delta T}{\\ln(r_2/r_1)/k+1/(hr_2)}=${fmt(qi, 1)}\\ \\text{W/m}\\quad \\Delta T_{outer}=${fmt(outside, 1)}\\ \\text{K}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="r1"
            label={'r_1'}
            name="pipe outer radius"
            def="Radius of the bare pipe, where the insulation begins. If it is below the critical radius, thin insulation increases the heat loss."
            min={5}
            max={30}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="r2"
            label={'r_2'}
            name="insulation outer radius"
            def="Radius to the outside of the insulation. The insulation thickness is this minus the pipe radius."
            min={10}
            max={80}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label={'k'}
            name="insulation conductivity"
            def="Thermal conductivity of the insulation. A lower value insulates better and makes the critical radius smaller."
            min={0.03}
            max={0.5}
            step={0.01}
            unit=" W/m·K"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label={'h'}
            name="outside film coefficient"
            def="Heat-transfer coefficient between the outer surface and the surrounding air. A higher value makes the critical radius smaller."
            min={5}
            max={50}
            step={1}
            unit=" W/m²K"
          />
          <Sl
            v={v}
            set={set}
            k="dT"
            label={'\\Delta T'}
            name="pipe-to-ambient difference"
            def="Temperature of the pipe surface minus that of the surrounding air. Heat loss is proportional to it."
            min={20}
            max={100}
            step={5}
            unit=" K"
          />
          <Note>
            {
              'In a cylinder the outer area grows with radius. Adding insulation raises the conduction resistance but lowers the convection resistance 1/(2πrh). Heat loss peaks at the critical radius r_c = k/h. If the bare pipe is smaller than r_c, a thin layer of insulation INCREASES the loss. Beyond r_c the loss starts to fall, and it drops below that of the bare pipe only at a larger radius. If r1 is above k/h, every layer reduces the loss.'
            }
          </Note>
        </>
      }
    >
      <Body solids={solids} cut={100} />
      <Dimension a={[0, 0, LENGTH / 2 + 0.1]} b={[R1 * S, 0, LENGTH / 2 + 0.1]} text={`r₁ = ${v.r1} mm`} />
      {r2 > R1 && (
        <Dimension
          a={[0, 0, -LENGTH / 2 - 0.4]}
          b={[-r2 * S, 0, -LENGTH / 2 - 0.4]}
          text={`r₂ = ${v.r2} mm`}
        />
      )}
    </LabSplit>
  )
}
