import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L07WireDraw() {
  const [v, set] = useVals({ r: 0.3, al: 10, mu: 0.1 })
  const K = 600,
    n = 0.2,
    A = (v.al * Math.PI) / 180
  const sd = (r: number) => {
    const e = Math.log(1 / (1 - r)),
      Yf = (K * e ** n) / (1 + n),
      Do = 1,
      Df = Math.sqrt(1 - r),
      Lc = (Do - Df) / (2 * Math.sin(A)),
      phi = 0.88 + 0.12 * ((Do + Df) / 2 / Lc)
    return Yf * (1 + v.mu / Math.tan(A)) * phi * e
  }
  const sy = (r: number) => K * Math.log(1 / (1 - r)) ** n,
    rs = lin(0.05, 0.65, 60),
    sd0 = sd(v.r),
    sy0 = sy(v.r)
  let rmax = 0.05
  for (const x of rs) if (sd(x) < sy(x)) rmax = x
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: rs, y: rs.map(sd), color: C.orange, label: 'draw stress' },
          { x: rs, y: rs.map(sy), color: C.red, label: 'strength of drawn wire' },
        ],
        opts: { xlabel: 'area reduction r', ylabel: 'stress [MPa]', xr: [0.05, 0.65] },
        mark: [v.r, sd0],
      },
    ])
  }
  return (
    <Lab2D
      title="Wire and rod drawing: draw stress and maximum reduction"
      sub="draw stress with friction and die angle, compared with the strength of the drawn wire"
      draw={draw}
      readout={`\\sigma_d=\\bar Y_f\\Big(1+\\dfrac{\\mu}{\\tan\\alpha}\\Big)\\phi\\ln\\dfrac{A_0}{A_f}=${fmt(sd0, 0)}\\ \\text{MPa}\\quad Y_{exit}=${fmt(sy0, 0)}\\ \\text{MPa}\\quad r_{max}\\approx${fmt(rmax, 2)}\\quad ${sd0 < sy0 ? '\\\\text{safe}' : '\\\\text{wire breaks}'}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="r"
            label={'r'}
            name="area reduction"
            def="Fraction of the cross-section removed in one pass. Too much and the drawn wire breaks."
            min={0.05}
            max={0.65}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="al"
            label={'\\alpha'}
            name="die half-angle"
            def="Angle between the die wall and the wire axis. A small angle increases friction, a large one increases redundant shearing."
            min={3}
            max={20}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="mu"
            label={'\\mu'}
            name="die friction"
            def="Coefficient of friction between wire and die. Lubrication lowers it, and with it the draw stress."
            min={0.02}
            max={0.2}
            step={0.01}
            unit=""
          />
          <Note>
            {
              'The wire is pulled through the die, so the draw stress must be less than the strength of the already-reduced wire. In the ideal frictionless case σd = Ȳf ln(A0/Af) and the wire fails when the reduction reaches about 63 % (strain 1 for a non-hardening metal). Friction and redundant work (the factor φ) cut the practical limit to 40 to 50 %, which is why several dies are used in sequence. There is an optimum die angle that balances friction on the long contact (small α) against redundant work (large α).'
            }
          </Note>
        </>
      }
    />
  )
}
