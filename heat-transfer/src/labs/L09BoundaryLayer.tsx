import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L09BoundaryLayer() {
  const [v, set] = useVals({ u: 3, L: 1, Rc: 500000 })
  const nu = 1.57e-5,
    kf = 0.0263,
    Pr = 0.707,
    p3 = Math.cbrt(Pr)
  const hx = (x: number) => {
    const Re = (v.u * x) / nu
    return ((Re < v.Rc ? 0.332 * Math.sqrt(Re) : 0.0296 * Re ** 0.8) * p3 * kf) / x
  }
  const dl = (x: number) => {
    const Re = (v.u * x) / nu
    return Re < v.Rc ? (5 * x) / Math.sqrt(Re) : (0.37 * x) / Re ** 0.2
  }
  const xs = lin(0.005, v.L, 200)
  const hav = xs.reduce((s, x) => s + hx(x), 0) / xs.length
  const ReL = (v.u * v.L) / nu,
    xc = (v.Rc * nu) / v.u
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: xs, y: xs.map(hx), color: C.orange, label: 'h(x)' }],
        opts: { xlabel: 'x [m]', ylabel: 'h [W/m²K]', xr: [0, v.L], yr: [0, Math.max(...xs.map(hx)) * 1.1] },
        mark: [Math.min(xc, v.L), hx(Math.min(xc, v.L))],
      },
      {
        curves: [{ x: xs, y: xs.map((x) => dl(x) * 1000), color: C.blue, label: 'δ(x)' }],
        opts: {
          xlabel: 'x [m]',
          ylabel: 'thickness [mm]',
          xr: [0, v.L],
          yr: [0, Math.max(...xs.map((x) => dl(x) * 1000)) * 1.1],
        },
      },
    ])
  }
  return (
    <Lab2D
      title="Laminar and turbulent boundary layer on a flat plate"
      sub="local heat-transfer coefficient h(x) and thickness δ(x), air at about 300 K"
      draw={draw}
      readout={`Re_L=${fmt(ReL, 0)}\\quad x_c=${fmt(xc, 2)}\\ \\text{m}\\quad Nu_x=0.332Re_x^{1/2}Pr^{1/3}\\ (\\text{lam.})\\quad \\bar h=${fmt(hav, 1)}\\ \\text{W/m}^2\\text{K}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="u"
            label={'u_\\infty'}
            name="free-stream velocity"
            def="Speed of the air far from the plate. A higher speed thins the boundary layer and moves transition towards the leading edge."
            min={0.5}
            max={20}
            step={0.5}
            unit=" m/s"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label={'L'}
            name="plate length"
            def="Length of the plate in the flow direction."
            min={0.2}
            max={3}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="Rc"
            label={'Re_c'}
            name="transition Reynolds number"
            def="Reynolds number, based on distance from the leading edge, at which the layer turns turbulent. About 5×10⁵ is typical for a smooth plate."
            min={100000}
            max={1000000}
            step={100000}
            unit=""
          />
          <Note>
            {
              'Laminar: delta = 5x/sqrt(Re_x), local Nu_x = 0.332 Re_x^(1/2) Pr^(1/3); h falls as x^(-1/2) because the layer thickens. Where Re_x passes the transition value the layer turns turbulent, delta grows like x^(4/5) and h jumps up (Nu_x = 0.0296 Re_x^(4/5) Pr^(1/3)). The plate-average h comes from integrating h(x) over L. Raise the velocity and the transition point moves toward the leading edge.'
            }
          </Note>
        </>
      }
    />
  )
}
