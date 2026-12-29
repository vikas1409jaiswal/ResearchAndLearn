import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L13SemiInfinite() {
  const [v, set] = useVals({ al: 12, t: 60, Ts: 100, k: 15 })
  const erf = (x: number) => {
    const s = Math.sign(x),
      a = Math.abs(x),
      tt = 1 / (1 + 0.3275911 * a)
    return (
      s *
      (1 -
        ((((1.061405429 * tt - 1.453152027) * tt + 1.421413741) * tt - 0.284496736) * tt + 0.254829592) *
          tt *
          Math.exp(-a * a))
    )
  }
  const al = v.al * 1e-6,
    Ti = 20,
    T = (x: number) => v.Ts + (Ti - v.Ts) * erf(x / (2 * Math.sqrt(al * v.t))),
    dl = 4 * Math.sqrt(al * v.t)
  const qs = (v.k * (v.Ts - Ti)) / Math.sqrt(Math.PI * al * v.t)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const xm = Math.max(dl * 1.5, 0.01),
      xs = lin(0, xm, 100)
    plots(g, W, H, [
      {
        curves: [{ x: xs.map((x) => x * 1000), y: xs.map(T), color: C.orange, label: 'T(x,t)' }],
        opts: { xlabel: 'depth x [mm]', ylabel: 'temperature [°C]', xr: [0, xm * 1000], yr: [0, v.Ts * 1.1] },
        mark: [dl * 1000, T(dl)],
      },
    ])
  }
  return (
    <Lab2D
      title="Transient conduction in a semi-infinite solid"
      sub="sudden surface temperature: erf similarity solution (also transient diffusion)"
      draw={draw}
      readout={`\\dfrac{T-T_s}{T_i-T_s}=\\text{erf}\\Big(\\dfrac{x}{2\\sqrt{\\alpha t}}\\Big)\\quad \\delta\\approx4\\sqrt{\\alpha t}=${fmt(dl * 1000, 1)}\\ \\text{mm}\\quad q''_s=\\dfrac{k(T_s-T_i)}{\\sqrt{\\pi\\alpha t}}=${fmt(qs / 1000, 2)}\\ \\text{kW/m}^2`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="al"
            label={'\\alpha'}
            name="thermal diffusivity"
            def="Conductivity divided by density times specific heat. It says how fast a temperature change spreads into the solid."
            min={1}
            max={100}
            step={1}
            unit=" ×10⁻⁶ m²/s"
          />
          <Sl
            v={v}
            set={set}
            k="t"
            label={'t'}
            name="time"
            def="Time since the surface temperature was changed. The heated depth grows with its square root."
            min={1}
            max={3600}
            step={10}
            unit=" s"
          />
          <Sl
            v={v}
            set={set}
            k="Ts"
            label={'T_s'}
            name="surface temperature"
            def="Temperature to which the surface is suddenly raised and then held. The solid starts at 20 °C."
            min={50}
            max={200}
            step={10}
            unit=" °C"
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label={'k'}
            name="conductivity"
            def="Thermal conductivity of the solid. At a given diffusivity it sets the surface heat flux, not the temperature profile."
            min={1}
            max={400}
            step={1}
            unit=" W/m·K"
          />
          <Note>
            {
              'When the solid is thick compared with the penetration depth, the far end never notices the surface and the problem has a similarity solution in x/(2 sqrt(alpha t)). The thermal penetration depth is about 4 sqrt(alpha t) and the surface heat flux decays as t^(-1/2). Use it for quenching, ground temperature, or skin contact. Mass transfer has the same maths: replace alpha by the diffusion coefficient D_AB and T by concentration (diffusion of a gas into a thick solid). Initial temperature 20 °C.'
            }
          </Note>
        </>
      }
    />
  )
}
