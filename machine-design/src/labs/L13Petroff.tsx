import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L13Petroff() {
  const [v, set] = useVals({ mu: 20, N: 30, P: 1, rc: 1000, D: 50 })
  const S = (mu: number, N: number, P: number) => ((mu / 1000) * N) / (P * 1e6),
    fp = (s: number) => 2 * Math.PI * Math.PI * s * v.rc
  const s0 = S(v.mu, v.N, v.P),
    f0 = fp(s0),
    Wl = v.P * 1e6 * (v.D / 1000) ** 2,
    Tq = f0 * Wl * (v.D / 2000),
    Pw = (Tq * 2 * Math.PI * v.N) / 1000
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const ss = lin(-8, -4, 80).map((e) => 10 ** e)
    plots(g, W, H, [
      {
        curves: [
          { x: ss.map((s) => Math.log10(s)), y: ss.map((s) => fp(s)), color: C.orange, label: 'Petroff f' },
        ],
        opts: { xlabel: 'log10 (μN/P)', ylabel: 'friction coefficient f', xr: [-8, -4], yr: [0, 0.2] },
        mark: [Math.log10(s0), f0],
      },
    ])
  }
  return (
    <Lab2D
      title="Journal bearing friction (Petroff)"
      sub="a lightly loaded journal: friction coefficient from viscosity, speed and pressure"
      draw={draw}
      readout={`\\dfrac{\\mu N}{P}=${fmt(s0 * 1e6, 3)}\\times10^{-6}\\quad f=2\\pi^2\\dfrac{\\mu N}{P}\\dfrac rc=${fmt(f0, 4)}\\quad T=fWr=${fmt(Tq, 2)}\\ \\text{N·m}\\quad \\text{power loss}=${fmt(Pw, 2)}\\ \\text{kW}\\ (L/D=1)`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="mu"
            label={'\\mu'}
            name="oil viscosity"
            def="Dynamic viscosity of the oil at its working temperature. Friction is proportional to it."
            min={5}
            max={100}
            step={1}
            unit=" mPa·s"
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="speed"
            def="Rotational speed of the journal, in revolutions per second."
            min={5}
            max={60}
            step={1}
            unit=" rev/s"
          />
          <Sl
            v={v}
            set={set}
            k="P"
            label={'P'}
            name="bearing pressure"
            def="Radial load divided by the projected area, which is the journal length times its diameter."
            min={0.1}
            max={5}
            step={0.1}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="rc"
            label={'r/c'}
            name="radius ÷ clearance"
            def="Journal radius divided by the radial clearance. A tighter bearing has a larger ratio and more friction."
            min={500}
            max={2000}
            step={50}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="D"
            label={'D'}
            name="journal diameter"
            def="Diameter of the journal. The bearing length is taken equal to it."
            min={20}
            max={100}
            step={5}
            unit=" mm"
          />
          <Note>
            {
              'Petroff assumed a concentric (unloaded) journal: shear in the oil film gives friction torque, f = 2 pi² (μ N / P)(r / c). The group μN/P (with N in rev/s and P in the units of viscosity per time) is the bearing characteristic; friction coefficient is proportional to it. At very low values the film is thin and boundary friction (f about 0.05 to 0.15) takes over: thus the minimum on the Stribeck curve. Real loaded bearings are eccentric and need the Raimondi–Boyd charts, but Petroff’s law gives the right scale and the trends.'
            }
          </Note>
        </>
      }
    />
  )
}
