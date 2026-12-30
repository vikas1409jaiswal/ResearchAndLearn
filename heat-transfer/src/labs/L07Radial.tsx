import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { criticalRadius, heatLoss } from '../lib/radial'

export default function L07Radial() {
  const [v, set] = useVals({ r1: 10, r2: 20, k: 0.15, h: 10, dT: 60 })
  const R1 = v.r1 / 1000,
    r2 = Math.max(v.r2, v.r1) / 1000,
    rc = criticalRadius('cylinder', v.k, v.h)
  const q = (r: number) => heatLoss({ shape: 'cylinder', r1: R1, r2: r, k: v.k, h: v.h, dT: v.dT })
  const qb = q(R1),
    qi = q(r2)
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
    <Lab2D
      title="Radial conduction and the critical radius"
      sub="insulating a pipe can increase heat loss when the radius is small"
      draw={draw}
      readout={`${v.r2 < v.r1 ? '\\text{no insulation } (r_2\\lt r_1)\\quad ' : ''}r_c=\\dfrac kh=${fmt(rc * 1000, 1)}\\ \\text{mm}\\quad q'_{bare}=${fmt(qb, 1)}\\ \\text{W/m}\\quad q'(r_2)=\\dfrac{2\\pi\\Delta T}{\\ln(r_2/r_1)/k+1/(hr_2)}=${fmt(qi, 1)}\\ \\text{W/m}`}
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
    />
  )
}
