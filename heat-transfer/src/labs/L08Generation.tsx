import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L08Generation() {
  const [v, set] = useVals({ q: 1, L: 20, k: 20, h: 1000 })
  const L = v.L / 1000,
    qd = v.q * 1e6,
    Ti = 30,
    Ts = Ti + (qd * L) / v.h,
    T0 = Ts + (qd * L * L) / (2 * v.k)
  const T = (x: number) => Ts + ((qd * L * L) / (2 * v.k)) * (1 - (x * x) / (L * L))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const xs = lin(-v.L, v.L, 80)
    plots(g, W, H, [
      {
        curves: [{ x: xs, y: xs.map((x) => T(x / 1000)), color: C.red, label: 'T(x)' }],
        opts: {
          xlabel: 'x [mm]',
          ylabel: 'temperature [°C]',
          xr: [-v.L, v.L],
          yr: [0, Math.max(T0 * 1.1, 60)],
        },
        mark: [0, T0],
      },
    ])
  }
  return (
    <Lab2D
      title="Conduction with internal heat generation"
      sub="plane wall cooled on both faces: a parabolic temperature profile"
      draw={draw}
      readout={`T(x)=T_s+\\dfrac{\\dot q L^2}{2k}\\Big(1-\\dfrac{x^2}{L^2}\\Big)\\quad T_s=T_\\infty+\\dfrac{\\dot qL}{h}=${fmt(Ts, 1)}\\ ^\\circ\\text{C}\\quad T_0=${fmt(T0, 1)}\\ ^\\circ\\text{C}\\quad T_0-T_s=${fmt(T0 - Ts, 1)}\\ \\text{K}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="q"
            label={'q'}
            name="volumetric heat generation"
            def="Heat produced in each cubic metre of the wall, for example by electric current or nuclear fission."
            min={0.1}
            max={5}
            step={0.1}
            unit=" MW/m³"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label={'L'}
            name="half thickness"
            def="Distance from the centreline of the wall to either cooled face. The rise inside the wall grows with its square."
            min={5}
            max={50}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label={'k'}
            name="conductivity"
            def="Thermal conductivity of the wall. A higher value brings the centre closer to the surface temperature."
            min={1}
            max={100}
            step={1}
            unit=" W/m·K"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label={'h'}
            name="convection coefficient"
            def="Heat-transfer coefficient between each face and the fluid at 30 °C. A higher value lowers the surface temperature."
            min={100}
            max={5000}
            step={100}
            unit=" W/m²K"
          />
          <Note>
            {
              'Everything generated in the half-wall must leave through one face: q_surface = q̇ L. The profile is a parabola with zero slope at the centreline (symmetry). Two resistances stack: the surface sits q̇L/h above the fluid (convection) and the centre sits q̇L²/2k above the surface (conduction). The same method gives wires carrying current and fuel rods (cylindrical form: T0 − Ts = q̇ r²/4k). Ambient fixed at 30 °C.'
            }
          </Note>
        </>
      }
    />
  )
}
