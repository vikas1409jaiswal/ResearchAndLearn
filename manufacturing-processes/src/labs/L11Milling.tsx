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
            def="Diameter of the milling cutter. At the same spindle speed, a larger cutter has a higher cutting speed."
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
            def="Number of cutting edges on the cutter. Feed rate is proportional to it."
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
            def="Rotational speed of the spindle. It sets both the cutting speed and the feed rate."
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
            def="Distance the work advances for each tooth that passes. It sets the chip thickness."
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
            def="Thickness of the layer removed in one pass."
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
            def="Width of the surface cut in one pass."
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
            def="Length to be milled. The cutter also travels a short approach distance before full depth."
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
            def="Energy needed to remove one cubic millimetre of metal. About 2.7 for steel and 0.7 for aluminium."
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
