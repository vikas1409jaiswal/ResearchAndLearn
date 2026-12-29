import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L12Fresnel() {
  const [v, set] = useVals({ n1: 1, n2: 1.5, th: 45 })
  const rad = (d: number) => (d * Math.PI) / 180,
    st = (t: number) => (v.n1 / v.n2) * Math.sin(rad(t)),
    gam = (t: number) => {
      const s = st(t)
      if (s >= 1) return [1, 1]
      const ct = Math.sqrt(1 - s * s),
        ci = Math.cos(rad(t))
      return [
        Math.abs((v.n1 * ci - v.n2 * ct) / (v.n1 * ci + v.n2 * ct)),
        Math.abs((v.n2 * ci - v.n1 * ct) / (v.n2 * ci + v.n1 * ct)),
      ]
    }
  const ths = lin(0, 89.5, 180),
    te = gam(v.th)[0],
    tm_ = gam(v.th)[1],
    thB = (Math.atan(v.n2 / v.n1) * 180) / Math.PI,
    thC = v.n1 > v.n2 ? (Math.asin(v.n2 / v.n1) * 180) / Math.PI : NaN,
    r0 = ((v.n1 - v.n2) / (v.n1 + v.n2)) ** 2
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ths, y: ths.map((t) => gam(t)[0]), color: C.red, label: 'TE (perpendicular)' },
          { x: ths, y: ths.map((t) => gam(t)[1]), color: C.blue, label: 'TM (parallel)' },
        ],
        opts: {
          xlabel: 'angle of incidence [deg]',
          ylabel: '|reflection coefficient|',
          xr: [0, 90],
          yr: [0, 1.05],
        },
        mark: [v.th, te],
      },
    ])
  }
  return (
    <Lab2D
      title="Reflection at a dielectric interface: oblique incidence"
      sub="Fresnel coefficients for TE and TM polarisation; Brewster and critical angles"
      draw={draw}
      readout={`|\\Gamma_{TE}|=${fmt(te, 3)}\\quad |\\Gamma_{TM}|=${fmt(tm_, 3)}\\quad \\theta_B=\\tan^{-1}\\dfrac{n_2}{n_1}=${fmt(thB, 1)}^\\circ\\quad \\theta_c=${Number.isNaN(thC) ? '\\\\text{none}' : fmt(thC, 1) + '^\\\\circ'}\\quad \\text{normal incidence: }R=\\Big(\\dfrac{n_1-n_2}{n_1+n_2}\\Big)^2=${fmt(r0 * 100, 2)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="n1"
            label={'n_1'}
            name="refractive index 1"
            def="Index of the medium the wave comes from. If it is larger than the second index, total internal reflection is possible."
            min={1}
            max={3.5}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="n2"
            label={'n_2'}
            name="refractive index 2"
            def="Index of the medium behind the interface. At normal incidence, the closer it is to the first index, the less is reflected."
            min={1}
            max={3.5}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="th"
            label={'\\theta_i'}
            name="angle of incidence"
            def="Angle between the incoming ray and the normal to the interface."
            min={0}
            max={89}
            step={1}
            unit="°"
          />
          <Note>
            {
              'Snell’s law n1 sin θi = n2 sin θt and the continuity of the tangential E and H fields give the Fresnel coefficients. At normal incidence both polarisations reflect (n1 − n2)/(n1 + n2): 4 % of the power for air to glass. TM (E in the plane of incidence) has zero reflection at the Brewster angle tan θB = n2/n1, used for laser windows and polarising sheets. Going from a denser to a lighter medium (n1 greater than n2) there is a critical angle sin θc = n2/n1 beyond which the wave is totally reflected, the principle of optical fibres. At grazing incidence everything reflects.'
            }
          </Note>
        </>
      }
    />
  )
}
