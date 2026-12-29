import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L07Involute() {
  const [v, set] = useVals({ N1: 20, N2: 40, phi: 20, m: 2 })
  const ph = (v.phi * Math.PI) / 180
  const CR = (n1: number, n2: number, p: number) => {
    const r1 = (v.m * n1) / 2,
      r2 = (v.m * n2) / 2,
      a1 = Math.sqrt((r1 + v.m) ** 2 - (r1 * Math.cos(p)) ** 2),
      a2 = Math.sqrt((r2 + v.m) ** 2 - (r2 * Math.cos(p)) ** 2)
    return (a1 + a2 - (r1 + r2) * Math.sin(p)) / (Math.PI * v.m * Math.cos(p))
  }
  const cr = CR(v.N1, v.N2, ph),
    Nmin = 2 / Math.sin(ph) ** 2,
    Cd = (v.m * (v.N1 + v.N2)) / 2,
    rb1 = ((v.m * v.N1) / 2) * Math.cos(ph)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const n1 = lin(8, 60, 100),
      ps = lin(14, 26, 60)
    plots(g, W, H, [
      {
        curves: [
          { x: n1, y: n1.map((n) => CR(n, v.N2, ph)), color: C.blue, label: 'CR vs pinion teeth' },
          { x: [8, 60], y: [1, 1], color: C.red, label: 'CR = 1' },
        ],
        opts: { xlabel: 'pinion teeth N1', ylabel: 'contact ratio', xr: [8, 60] },
        mark: [v.N1, cr],
      },
      {
        curves: [
          { x: ps, y: ps.map((p) => CR(v.N1, v.N2, (p * Math.PI) / 180)), color: C.orange, label: 'CR vs φ' },
        ],
        opts: { xlabel: 'pressure angle φ [deg]', ylabel: 'contact ratio', xr: [14, 26] },
        mark: [v.phi, cr],
      },
    ])
  }
  return (
    <Lab2D
      title="Spur gears: involute geometry and contact ratio"
      sub="module, pressure angle, undercutting and how many teeth are in contact"
      draw={draw}
      readout={`C=\\dfrac{m(N_1+N_2)}2=${fmt(Cd, 1)}\\ \\text{mm}\\quad r_b=r\\cos\\phi=${fmt(rb1, 2)}\\ \\text{mm}\\quad CR=\\dfrac{\\sqrt{r_{a1}^2-r_{b1}^2}+\\sqrt{r_{a2}^2-r_{b2}^2}-C\\sin\\phi}{\\pi m\\cos\\phi}=${fmt(cr, 2)}\\quad N_{min}=\\dfrac2{\\sin^2\\phi}=${fmt(Nmin, 1)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="N1"
            label={'N_1'}
            name="pinion teeth"
            def="Teeth on the driving gear, normally the smaller one. Below the minimum number, the teeth are undercut at the root."
            min={8}
            max={60}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="N2"
            label={'N_2'}
            name="gear teeth"
            def="Teeth on the driven gear. Divided by the pinion teeth it gives the speed ratio."
            min={20}
            max={120}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="phi"
            label={'\\phi'}
            name="pressure angle"
            def="Angle between the line of action and the common tangent of the pitch circles. The usual value is 20°."
            min={14}
            max={26}
            step={0.5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="m"
            label={'m'}
            name="module"
            def="Pitch diameter divided by the number of teeth. Two gears mesh only if it is the same for both."
            min={1}
            max={6}
            step={0.5}
            unit=" mm"
          />
          <Note>
            {
              'The involute tooth keeps a constant velocity ratio even if the centre distance drifts, because the base circles fix the ratio. The contact ratio CR is the average number of tooth pairs in contact: it must stay above about 1.2 or the drive hammers. Larger pressure angle lowers CR but allows fewer teeth before undercutting (N_min = 2/sin²φ for a full-depth rack: 17 teeth at 20°). Try a pinion with fewer teeth than N_min: the readout shows the undercut limit.'
            }
          </Note>
        </>
      }
    />
  )
}
