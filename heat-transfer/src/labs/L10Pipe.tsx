import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10Pipe() {
  const [v, set] = useVals({ D: 25, m: 0.3, Ts: 80, L: 5 })
  const D = v.D / 1000,
    mu = 8e-4,
    kf = 0.61,
    Pr = 5.5,
    cp = 4180,
    Tmi = 20
  const Re = (4 * v.m) / (Math.PI * D * mu),
    Nu = Re < 2300 ? 3.66 : 0.023 * Re ** 0.8 * Pr ** 0.4,
    hh = (Nu * kf) / D
  const NTU = (Math.PI * D * hh * v.L) / (v.m * cp),
    Tm = (x: number) => v.Ts - (v.Ts - Tmi) * Math.exp(-(Math.PI * D * hh * x) / (v.m * cp))
  const q = v.m * cp * (Tm(v.L) - Tmi)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const xs = lin(0, v.L, 100)
    plots(g, W, H, [
      {
        curves: [
          { x: xs, y: xs.map(Tm), color: C.red, label: 'T_m(x)' },
          { x: [0, v.L], y: [v.Ts, v.Ts], color: C.axis, label: 'wall' },
        ],
        opts: { xlabel: 'x [m]', ylabel: 'mean water temperature [°C]', xr: [0, v.L], yr: [0, 110] },
        mark: [v.L, Tm(v.L)],
      },
    ])
  }
  return (
    <Lab2D
      title="Internal flow: mean temperature along a heated pipe"
      sub="wall at constant temperature, water inside: T_m(x) approaches T_s exponentially"
      draw={draw}
      readout={`Re=${fmt(Re, 0)}\\quad Nu=${fmt(Nu, 1)}\\quad h=${fmt(hh, 0)}\\ \\text{W/m}^2\\text{K}\\quad NTU=\\dfrac{hPL}{\\dot mc_p}=${fmt(NTU, 2)}\\quad T_{out}=${fmt(Tm(v.L), 1)}\\ ^\\circ\\text{C}\\quad q=${fmt(q / 1000, 1)}\\ \\text{kW}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="D"
            label={'D'}
            name="pipe diameter"
            def="Inside diameter of the pipe. At the same mass flow, a smaller pipe has faster flow and a higher heat-transfer coefficient."
            min={10}
            max={50}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="m"
            label={'\\dot m'}
            name="mass flow"
            def="Mass of water flowing through the pipe each second."
            min={0.02}
            max={1}
            step={0.02}
            unit=" kg/s"
          />
          <Sl
            v={v}
            set={set}
            k="Ts"
            label={'T_s'}
            name="wall temperature"
            def="Constant temperature of the pipe wall. The water, entering at 20 °C, approaches it but never passes it."
            min={40}
            max={100}
            step={5}
            unit=" °C"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label={'L'}
            name="length"
            def="Heated length of the pipe. Each extra metre adds less, because the water is already closer to the wall temperature."
            min={1}
            max={10}
            step={0.5}
            unit=" m"
          />
          <Note>
            {
              'Below Re about 2300 the flow is laminar and fully developed Nu = 3.66 (constant wall temperature), so h is small and independent of velocity; above it Dittus–Boelter Nu = 0.023 Re^(4/5) Pr^(0.4) applies and h grows with flow rate. The energy balance m cp dTm = h (Ts − Tm) P dx integrates to Ts − Tm(x) = (Ts − Tmi) exp(−P h x /(m cp)). Water properties are held at roughly 30 °C; entrance effects are ignored.'
            }
          </Note>
        </>
      }
    />
  )
}
