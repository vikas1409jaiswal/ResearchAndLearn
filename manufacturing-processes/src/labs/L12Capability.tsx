import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L12Capability() {
  const [v, set] = useVals({ mu: 10.01, sg: 0.015 })
  const LSL = 9.95,
    USL = 10.05,
    erf = (x: number) => {
      const s = Math.sign(x),
        a = Math.abs(x),
        t = 1 / (1 + 0.3275911 * a)
      return (
        s *
        (1 -
          ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
            t *
            Math.exp(-a * a))
      )
    }
  const Phi = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2)),
    Cp = (USL - LSL) / (6 * v.sg),
    Cpk = Math.min(USL - v.mu, v.mu - LSL) / (3 * v.sg),
    yld = Phi((USL - v.mu) / v.sg) - Phi((LSL - v.mu) / v.sg),
    ppm = (1 - yld) * 1e6
  const xs = lin(9.9, 10.1, 160),
    pdf = (x: number) => Math.exp(-0.5 * ((x - v.mu) / v.sg) ** 2) / (v.sg * Math.sqrt(2 * Math.PI))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const pk = pdf(v.mu)
    plots(g, W, H, [
      {
        curves: [
          { x: xs, y: xs.map(pdf), color: C.blue, label: 'process distribution' },
          { x: [LSL, LSL], y: [0, pk * 1.1], color: C.red, label: 'LSL' },
          { x: [USL, USL], y: [0, pk * 1.1], color: C.red, label: 'USL' },
        ],
        opts: {
          xlabel: 'dimension [mm]',
          ylabel: 'probability density',
          xr: [9.9, 10.1],
          yr: [0, pk * 1.15],
        },
        mark: [v.mu, pk],
      },
    ])
  }
  return (
    <Lab2D
      title="Process capability: Cp, Cpk and yield"
      sub="how well a process fits its tolerance band (nominal 10.00 mm ± 0.05)"
      draw={draw}
      readout={`C_p=\\dfrac{USL-LSL}{6\\sigma}=${fmt(Cp, 2)}\\quad C_{pk}=\\dfrac{\\min(USL-\\mu,\\mu-LSL)}{3\\sigma}=${fmt(Cpk, 2)}\\quad \\text{yield}=${fmt(yld * 100, 2)}\\%\\quad ${fmt(ppm, 0)}\\ \\text{ppm out of tolerance}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="mu"
            label={'\\mu'}
            name="process mean"
            def="Average size of the parts produced. The target is 10.00 mm, the middle of the tolerance band."
            min={9.95}
            max={10.05}
            step={0.002}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="sg"
            label={'\\sigma'}
            name="process standard deviation"
            def="Spread of the part sizes about their average. A smaller value raises both capability indices."
            min={0.004}
            max={0.03}
            step={0.001}
            unit=" mm"
          />
          <Note>
            {
              'Cp compares the width of the tolerance band to the natural spread of the process (6σ) and ignores centring; Cpk penalises an off-centre mean. A common minimum is Cpk of 1.33 (about 63 ppm), and six-sigma programmes aim for 2.0. Shift the mean to the centre to raise Cpk up to Cp; reduce σ (better machine, fixturing, tool wear control) to raise both. Normal distribution assumed; the tails give the fraction out of tolerance.'
            }
          </Note>
        </>
      }
    />
  )
}
