import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L06Rolling() {
  const [v, set] = useVals({ t0: 25, d: 4, R: 250, mu: 0.2, w: 300 })
  const K = 500,
    n = 0.2,
    dmax = v.mu * v.mu * v.R,
    dd = Math.min(v.d, v.t0 * 0.9),
    tf = v.t0 - dd,
    eps = Math.log(v.t0 / tf),
    Yf = (K * eps ** n) / (1 + n),
    Lc = Math.sqrt(v.R * dd),
    F = (Yf * v.w * Lc) / 1e6
  const Ff = (x: number) => {
      const e = Math.log(v.t0 / (v.t0 - x))
      return (((K * e ** n) / (1 + n)) * v.w * Math.sqrt(v.R * x)) / 1e6
    },
    xs = lin(0.5, Math.min(15, v.t0 * 0.9), 60)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: xs, y: xs.map(Ff), color: C.orange, label: 'rolling force' }],
        opts: { xlabel: 'draft d [mm]', ylabel: 'force [MN]', xr: [0.5, Math.min(15, v.t0 * 0.9)] },
        mark: [dd, F],
      },
    ])
  }
  return (
    <Lab2D
      title="Flat rolling: draft, contact length and rolling force"
      sub="maximum draft μ²R, force F = Ȳf w L"
      draw={draw}
      readout={`d_{max}=\\mu^2R=${fmt(dmax, 1)}\\ \\text{mm}${dd > dmax ? '\\\\ \\\\text{(draft exceeds max: rolls cannot bite)}' : ''}\\quad L=\\sqrt{Rd}=${fmt(Lc, 1)}\\ \\text{mm}\\quad \\bar Y_f=${fmt(Yf, 0)}\\ \\text{MPa}\\quad F=\\bar Y_fwL=${fmt(F, 2)}\\ \\text{MN}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="t0"
            label={'t_0'}
            name="entry thickness"
            def="Thickness of the strip before it enters the rolls."
            min={10}
            max={50}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label={'d'}
            name="draft (reduction in thickness)"
            def="Entry thickness minus exit thickness in one pass. It cannot exceed μ²R, or the rolls do not grip the strip."
            min={0.5}
            max={15}
            step={0.5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="R"
            label={'R'}
            name="roll radius"
            def="Radius of the work rolls. Larger rolls allow more draft, but their longer contact raises the force."
            min={100}
            max={500}
            step={10}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="mu"
            label={'\\mu'}
            name="roll friction"
            def="Coefficient of friction between rolls and strip. It pulls the strip in, so it limits the draft."
            min={0.05}
            max={0.4}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="w"
            label={'w'}
            name="strip width"
            def="Width of the strip. The rolling force is proportional to it."
            min={100}
            max={1000}
            step={50}
            unit=" mm"
          />
          <Note>
            {
              'The strip is drawn into the roll gap by friction; this needs the draft d = t0 − tf not to exceed μ² R. Contact length L = sqrt(R d) (roll flattening ignored). The rolling force is the average flow stress times the contact area; the flow stress comes from the strength coefficient K = 500 MPa and strain-hardening exponent n = 0.2 over the true strain ln(t0/tf). A smaller roll radius reduces force (short contact) but bites less; cold rolling lowers μ with lubricant.'
            }
          </Note>
        </>
      }
    />
  )
}
