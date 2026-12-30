import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'
import { flowFor, headLoss, parallel } from '../lib/viscous.ts'

export default function L19PipeNetwork() {
  const [v, set] = useVals({ Q: 0.05, D1: 150, L1: 200, D2: 100, L2: 150, e: 0.15 })
  const D1 = v.D1 / 1000,
    D2 = v.D2 / 1000,
    e = v.e / 1000
  const { h, Q1, Q2 } = parallel(v.Q, [D1, v.L1], [D2, v.L2], e)
  const V1 = Q1 / ((Math.PI * D1 * D1) / 4),
    V2 = Q2 / ((Math.PI * D2 * D2) / 4)
  const Qs = Array.from({ length: 60 }, (_, i) => ((i + 1) / 60) * 2 * v.Q)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hs = Array.from({ length: 60 }, (_, i) => ((i + 1) / 60) * Math.max(h * 2, 1))
    plotBox(
      g,
      { x: 60, y: 24, w: W - 80, h: H - 70 },
      [
        { x: Qs, y: Qs.map((q) => headLoss(q, D1, v.L1, e)), color: C.blue, label: 'pipe 1 alone' },
        { x: Qs, y: Qs.map((q) => headLoss(q, D2, v.L2, e)), color: C.orange, label: 'pipe 2 alone' },
        {
          x: hs.map((hh) => flowFor(hh, D1, v.L1, e) + flowFor(hh, D2, v.L2, e)),
          y: hs,
          color: C.green,
          label: 'parallel combination',
        },
        { x: [v.Q], y: [h], color: C.red, label: 'operating point' },
      ],
      { xlabel: 'Q [m³/s]', ylabel: 'head loss h_f [m]', yr: [0, Math.max(h * 2, 1)] },
    )
  }
  return (
    <Lab2D
      title="Parallel pipes: flow split by equal head loss"
      sub="h_f1 = h_f2, Q = Q₁ + Q₂ (Darcy–Weisbach, Swamee–Jain f)"
      draw={draw}
      readout={`h_f=${fmt(h, 2)}\\ \\text{m}\\quad Q_1=${fmt(Q1 * 1000, 1)}\\ \\text{L/s}\\ (V_1=${fmt(V1, 2)}\\ \\text{m/s})\\quad Q_2=${fmt(Q2 * 1000, 1)}\\ \\text{L/s}\\ (V_2=${fmt(V2, 2)}\\ \\text{m/s})\\quad Q_1/Q_2=${fmt(Q1 / Q2, 2)}`}
      controls={
        <>
          <Slider
            label="Q"
            name="total flow"
            def="Total flow entering the parallel pair."
            value={v.Q}
            min={0.01}
            max={0.15}
            step={0.005}
            unit=" m³/s"
            onChange={(x) => set('Q', x)}
          />
          <Slider
            label="D_1"
            name="pipe 1 diameter"
            def="Inside diameter of pipe 1."
            value={v.D1}
            min={50}
            max={300}
            step={5}
            unit=" mm"
            onChange={(x) => set('D1', x)}
          />
          <Slider
            label="L_1"
            name="pipe 1 length"
            def="Length of pipe 1."
            value={v.L1}
            min={50}
            max={500}
            step={10}
            unit=" m"
            onChange={(x) => set('L1', x)}
          />
          <Slider
            label="D_2"
            name="pipe 2 diameter"
            def="Inside diameter of pipe 2."
            value={v.D2}
            min={50}
            max={300}
            step={5}
            unit=" mm"
            onChange={(x) => set('D2', x)}
          />
          <Slider
            label="L_2"
            name="pipe 2 length"
            def="Length of pipe 2."
            value={v.L2}
            min={50}
            max={500}
            step={10}
            unit=" m"
            onChange={(x) => set('L2', x)}
          />
          <Slider
            label="\varepsilon"
            name="roughness"
            def="Absolute roughness of both pipes (0.15 mm ≈ commercial steel)."
            value={v.e}
            min={0.01}
            max={1}
            step={0.01}
            unit=" mm"
            onChange={(x) => set('e', x)}
          />
          <Note>
            Both pipes see the same head loss, so the flow adds horizontally on the h–Q graph. A larger
            diameter carries disproportionately more (roughly Q ∝ D^2.5 for a given h in fully rough flow),
            and a longer pipe carries less (roughly Q ∝ 1/√L).
          </Note>
        </>
      }
    />
  )
}
