import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L07GasExchange() {
  const [v, set] = useVals({ B: 86, S: 86, dv: 30, nv: 2, N: 5000, e0: 0.88 })
  const Ap = (Math.PI * v.B * v.B) / 4,
    Ai = v.nv * ((Math.PI * v.dv * v.dv) / 4),
    Cs = 0.6,
    c0 = 340
  const Z = (n: number) => (Ap / (Cs * Ai)) * ((2 * (v.S / 1000) * n) / 60 / c0),
    ev = (n: number) => v.e0 * Math.max(0, 1 - (Z(n) / 0.65) ** 6),
    ns = lin(1000, 9000, 160)
  const Pw = (n: number) => (ev(n) * n) / 1000,
    z0 = Z(v.N),
    Sp = (2 * v.S * v.N) / 60000
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: ns, y: ns.map(ev), color: C.blue, label: 'ηv' }],
        opts: { xlabel: 'speed N [rpm]', ylabel: 'volumetric efficiency', xr: [1000, 9000], yr: [0, 1] },
        mark: [v.N, ev(v.N)],
      },
      {
        curves: [{ x: ns, y: ns.map(Pw), color: C.orange, label: 'relative power ∝ ηv N' }],
        opts: { xlabel: 'speed N [rpm]', ylabel: 'relative power', xr: [1000, 9000] },
        mark: [v.N, Pw(v.N)],
      },
    ])
  }
  return (
    <Lab2D
      title="Gas exchange: volumetric efficiency and valve choking"
      sub="the intake Mach index limits how much air an engine breathes at high speed"
      draw={draw}
      readout={`Z=\\dfrac{A_p}{C_sA_i}\\dfrac{\\bar S_p}{c_0}=${fmt(z0, 3)}\\quad \\bar S_p=${fmt(Sp, 1)}\\ \\text{m/s}\\quad \\eta_v=${fmt(ev(v.N), 3)}\\quad A_i=${fmt(Ai, 0)}\\ \\text{mm}^2`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="B"
            label={'B'}
            name="bore"
            def="Diameter of the cylinder. A larger bore needs more air and also leaves more room for valves."
            min={60}
            max={110}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="S"
            label={'S'}
            name="stroke"
            def="Distance the piston travels between its dead centres. A longer stroke raises the mean piston speed."
            min={60}
            max={110}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="dv"
            label={'d_v'}
            name="intake valve diameter"
            def="Diameter of each intake valve. A larger valve lowers the Mach index and postpones choking."
            min={20}
            max={45}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="nv"
            label={'n_v'}
            name="intake valves per cylinder"
            def="Number of intake valves in each cylinder. More valves give more flow area for the same bore."
            min={1}
            max={3}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="engine speed"
            def="Speed of the crankshaft. The gas speed through the intake valves rises with it."
            min={1000}
            max={9000}
            step={100}
            unit=" rpm"
          />
          <Sl
            v={v}
            set={set}
            k="e0"
            label={'\\eta_{v0}'}
            name="low-speed volumetric efficiency"
            def="Fraction of the swept volume filled with fresh charge when the engine turns slowly, before the valves limit the flow."
            min={0.7}
            max={0.95}
            step={0.01}
            unit=""
          />
          <Note>
            {
              'Volumetric efficiency is the actual air mass drawn in per cycle divided by the mass that would fill the swept volume at inlet density. At low speed it is set by the intake and exhaust tuning; at high speed the flow through the valves approaches the speed of sound (choking). The Mach index Z = (Ap/(Cs Ai))(Sp/c0) is the usual yardstick: ηv holds up to Z of about 0.5 and collapses towards 0.6 to 0.65. The relative-power curve shows a maximum, then a fall: why racing engines use more, bigger valves, short strokes and high revs. The curve shape here is an illustrative fit to the published trend.'
            }
          </Note>
        </>
      }
    />
  )
}
