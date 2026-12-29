import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L11Clutch() {
  const [v, set] = useVals({ mu: 0.3, F: 2000, ro: 100, rr: 0.6 })
  const Tw = (rr: number) => (v.mu * v.F * (v.ro / 1000) * (1 + rr)) / 2,
    Tp = (rr: number) => ((2 / 3) * v.mu * v.F * (v.ro / 1000) * (1 - rr ** 3)) / (1 - rr * rr)
  const xs = lin(0.2, 0.95, 60),
    ri = v.rr * v.ro,
    pmax = (v.F / (2 * Math.PI * ri * (v.ro - ri))) * 1
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: xs, y: xs.map(Tw), color: C.blue, label: 'uniform wear' },
          { x: xs, y: xs.map(Tp), color: C.orange, label: 'uniform pressure' },
        ],
        opts: { xlabel: 'ri/ro', ylabel: 'torque capacity [N·m]', xr: [0.2, 0.95] },
        mark: [v.rr, Tw(v.rr)],
      },
    ])
  }
  return (
    <Lab2D
      title="Disc clutch torque: uniform wear vs uniform pressure"
      sub="the same axial force transmits different torque depending on the wear assumption"
      draw={draw}
      readout={`T_{wear}=\\dfrac{\\mu F(r_o+r_i)}2=${fmt(Tw(v.rr), 1)}\\ \\text{N·m}\\quad T_{press}=\\dfrac23\\mu F\\dfrac{r_o^3-r_i^3}{r_o^2-r_i^2}=${fmt(Tp(v.rr), 1)}\\ \\text{N·m}\\quad p_{max}=\\dfrac F{2\\pi r_i(r_o-r_i)}=${fmt(pmax, 2)}\\ \\text{MPa}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="mu"
            label={'\\mu'}
            name="friction coefficient"
            def="Friction force divided by normal force between the clutch faces. Torque is proportional to it."
            min={0.1}
            max={0.6}
            step={0.02}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="F"
            label={'F'}
            name="axial force"
            def="Force that presses the clutch faces together, along the shaft."
            min={500}
            max={5000}
            step={100}
            unit=" N"
          />
          <Sl
            v={v}
            set={set}
            k="ro"
            label={'r_o'}
            name="outer radius"
            def="Outer radius of the friction lining. At the same force, a larger disc transmits more torque."
            min={60}
            max={200}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="rr"
            label={'r_i/r_o'}
            name="radius ratio"
            def="Inner radius of the lining divided by its outer radius. As it approaches 1, the two theories agree."
            min={0.2}
            max={0.95}
            step={0.01}
            unit=""
          />
          <Note>
            {
              'A new clutch plate has uniform pressure; after running in, wear makes the pressure highest at the inner radius with p·r constant (uniform wear). The uniform-wear torque is lower (a safe design value) and is the one normally used. For the same force the pressure assumption gives 2 to 3 per cent more torque for typical ratios. The best torque per size is at ri/ro near 0.58 (uniform wear, for a given maximum pressure and outer radius). Multiply by the number of friction surfaces for a multi-plate clutch.'
            }
          </Note>
        </>
      }
    />
  )
}
