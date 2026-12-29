import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L11Milling() {
  const [v, set] = useVals({ D: 100, nt: 4, N: 300, ft: 0.1, d: 3, w: 40, L: 250, Ps: 2.7 })
  const vc = (Math.PI * v.D * v.N) / 1000,
    fr = v.N * v.nt * v.ft,
    MRR = (v.w * v.d * fr) / 60,
    Pw = v.Ps * MRR,
    Aa = Math.sqrt(v.d * (v.D - v.d)),
    Tm = (v.L + Aa) / fr
  const fts = lin(0.02, 0.3, 60)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          {
            x: fts,
            y: fts.map((f) => ((v.w * v.d * v.N * v.nt * f) / 60 / 1000) * v.Ps),
            color: C.orange,
            label: 'cutting power [kW]',
          },
        ],
        opts: { xlabel: 'feed per tooth ft [mm]', ylabel: 'power [kW]', xr: [0.02, 0.3] },
        mark: [v.ft, Pw / 1000],
      },
      {
        curves: [
          {
            x: lin(100, 1500, 60),
            y: lin(100, 1500, 60).map((n) => (v.L + Aa) / (n * v.nt * v.ft)),
            color: C.blue,
            label: 'machining time [min]',
          },
        ],
        opts: { xlabel: 'spindle speed N [rpm]', ylabel: 'time [min]', xr: [100, 1500] },
        mark: [v.N, Tm],
      },
    ])
  }
  return (
    <Lab2D
      title="Milling: feed rate, material removal rate and power"
      sub="slab milling of a flat surface"
      draw={draw}
      readout={`v=\\pi DN=${fmt(vc, 0)}\\ \\text{m/min}\\quad f_r=Nn_tf_t=${fmt(fr, 0)}\\ \\text{mm/min}\\quad MRR=wdf_r=${fmt(MRR, 0)}\\ \\text{mm}^3/\\text{s}\\quad P=P_s\\,MRR=${fmt(Pw / 1000, 2)}\\ \\text{kW}\\quad T_m=\\dfrac{L+A}{f_r}=${fmt(Tm, 2)}\\ \\text{min}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="D"
            label={'D'}
            name="cutter diameter"

            min={40}
            max={200}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="nt"
            label={'n_t'}
            name="number of teeth"

            min={2}
            max={12}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="spindle speed"

            min={100}
            max={1500}
            step={20}
            unit=" rpm"
          />
          <Sl
            v={v}
            set={set}
            k="ft"
            label={'f_t'}
            name="feed per tooth"

            min={0.02}
            max={0.3}
            step={0.01}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label={'d'}
            name="depth of cut"

            min={0.5}
            max={10}
            step={0.5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="w"
            label={'w'}
            name="width of cut"

            min={10}
            max={100}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label={'L'}
            name="length of workpiece"

            min={50}
            max={500}
            step={10}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="Ps"
            label={'P_s'}
            name="specific energy"

            min={1}
            max={6}
            step={0.1}
            unit=" W·s/mm³"
          />
          <Note>
            {
              'Cutting speed v = π D N; feed rate f_r = N n_t f_t; material removal rate = w d f_r. Cutting power is the specific energy times the removal rate (2.7 W·s/mm³ is typical for steel, about 0.7 for aluminium) and must be below spindle power divided by mechanical efficiency. The approach distance A = sqrt(d (D − d)) is the extra travel needed for the cutter to reach full depth. Raising speed shortens time but shortens tool life by the Taylor equation; raising the feed per tooth raises MRR but also the force and the surface roughness.'
            }
          </Note>
        </>
      }
    />
  )
}
