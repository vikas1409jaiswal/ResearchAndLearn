import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L11Natural() {
  const [v, set] = useVals({ dT: 30, L: 0.5 })
  const nu = 1.7e-5,
    al = 2.4e-5,
    kf = 0.027,
    Pr = 0.71,
    beta = 1 / (300 + v.dT / 2)
  const NuF = (Ra: number) =>
    (0.825 + (0.387 * Ra ** (1 / 6)) / (1 + (0.492 / Pr) ** (9 / 16)) ** (8 / 27)) ** 2
  const Ra = (9.81 * beta * v.dT * v.L ** 3) / (nu * al),
    Nu = NuF(Ra),
    hh = (Nu * kf) / v.L
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const lr = lin(3, 12, 80),
      Ls = lin(0.1, 2, 60)
    plots(g, W, H, [
      {
        curves: [{ x: lr, y: lr.map((e) => Math.log10(NuF(10 ** e))), color: C.blue, label: 'log Nu' }],
        opts: { xlabel: 'log10 Ra_L', ylabel: 'log10 Nu_L', xr: [3, 12] },
        mark: [Math.log10(Ra), Math.log10(Nu)],
      },
      {
        curves: [
          {
            x: Ls,
            y: Ls.map((L) => (NuF((9.81 * beta * v.dT * L ** 3) / (nu * al)) * kf) / L),
            color: C.orange,
            label: 'h(L)',
          },
        ],
        opts: { xlabel: 'plate height L [m]', ylabel: 'h [W/m²K]', xr: [0.1, 2] },
        mark: [v.L, hh],
      },
    ])
  }
  return (
    <Lab2D
      title="Natural convection on a vertical plate"
      sub="Rayleigh number sets Nu (Churchill–Chu), air near 300 K"
      draw={draw}
      readout={`Ra_L=\\dfrac{g\\beta\\Delta TL^3}{\\nu\\alpha}=${fmt(Ra, 0)}\\quad Nu_L=${fmt(Nu, 1)}\\quad h=${fmt(hh, 2)}\\ \\text{W/m}^2\\text{K}\\quad q''=${fmt(hh * v.dT, 1)}\\ \\text{W/m}^2`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="dT"
            label={'\\Delta T'}
            name="plate-to-air difference"
            def="Temperature of the plate minus that of the still air. It creates the buoyancy that drives the flow."
            min={5}
            max={80}
            step={5}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label={'L'}
            name="plate height"
            def="Vertical height of the plate. The Rayleigh number grows with its cube."
            min={0.1}
            max={2}
            step={0.1}
            unit=" m"
          />
          <Note>
            {
              'There is no imposed velocity: buoyancy from the heated layer drives the flow. The governing group is Ra = g beta dT L^3/(nu alpha) = Gr·Pr; below Ra of about 1e9 the layer is laminar (h falls slowly with height, roughly L^(-1/4)), above it turns turbulent and h becomes nearly independent of L. Typical natural-convection coefficients in air are only 2 to 10 W/m²K, which is why radiation is comparable. Air properties fixed near 300 K.'
            }
          </Note>
        </>
      }
    />
  )
}
