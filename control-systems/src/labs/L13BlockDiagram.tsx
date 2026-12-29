import { useMemo } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { stepInfo, tfSim } from '../lib/tf'
import { fmt, useVals } from '@shared/vals'

export default function L13BlockDiagram() {
  const [v, set] = useVals({ K: 10, a: 1, b: 3, h1: 2, h2: 0.5 })
  // G1 = K, G2 = 1/(s+a), G3 = 1/(s+b); H1 around G2, H2 around everything. T = K / ((s+a+h1)(s+b) + K h2)
  const den = [1, v.a + v.h1 + v.b, (v.a + v.h1) * v.b + v.K * v.h2],
    num = [v.K]
  const r = useMemo(() => tfSim(num, den, () => 1, 8, 0.004, 2), [v]) // eslint-disable-line react-hooks/exhaustive-deps
  const dc = v.K / den[2],
    info = stepInfo(r.t, r.y, dc)
  const stable = den[1] > 0 && den[2] > 0
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const bw = 62,
      bh = 34,
      y0 = 52
    const box = (x: number, label: string, col = C.blue) => {
      g.strokeStyle = col
      g.lineWidth = 2
      g.strokeRect(x, y0 - bh / 2, bw, bh)
      text(g, label, x + 6, y0 + 5, col, 12)
    }
    const xs = [60, 170, 280],
      labels = [`G₁=${v.K}`, `G₂=1/(s+${v.a})`, `G₃=1/(s+${v.b})`]
    g.strokeStyle = C.text
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(8, y0)
    g.lineTo(W - 8, y0)
    g.stroke()
    xs.forEach((x, i) => {
      g.fillStyle = C.bg
      g.fillRect(x, y0 - bh / 2, bw, bh)
      box(x, labels[i])
    })
    text(g, 'R', 8, y0 - 12, C.text, 12)
    text(g, 'C', 380, y0 - 12, C.text, 12)
    g.strokeStyle = C.orange
    g.beginPath()
    g.moveTo(262, y0)
    g.lineTo(262, y0 + 40)
    g.lineTo(190, y0 + 40)
    g.lineTo(190, y0 + 17)
    g.stroke()
    text(g, `H₁=${v.h1} (inner loop)`, 190, y0 + 56, C.orange, 12)
    g.strokeStyle = C.red
    g.beginPath()
    g.moveTo(370, y0)
    g.lineTo(370, y0 + 80)
    g.lineTo(40, y0 + 80)
    g.lineTo(40, y0)
    g.stroke()
    text(g, `H₂=${v.h2} (outer loop)`, 90, y0 + 96, C.red, 12)
    text(g, `Mason: L₁ = −G₂H₁,  L₂ = −G₁G₂G₃H₂,  Δ = 1 − L₁ − L₂,  T = G₁G₂G₃ / Δ`, 14, y0 + 130, C.text, 13)
    plotBox(
      g,
      { x: 56, y: y0 + 150, w: W - 76, h: H - y0 - 190 },
      [{ x: r.t, y: r.y, color: C.green, label: 'closed-loop step response c(t)' }],
      { xlabel: 't [s]' },
    )
  }
  return (
    <Lab2D
      title="Block-diagram reduction and Mason's gain formula"
      sub="nested feedback loops → one transfer function"
      draw={draw}
      readout={`T(s)=\\frac{K}{(s+a+h_1)(s+b)+Kh_2}=\\frac{${v.K}}{s^2+${fmt(den[1])}s+${fmt(den[2])}}\\quad c(\\infty)=${fmt(dc, 3)}\\quad ${stable ? `M_p=${fmt(info.os, 1)}\\%` : '\\text{unstable}'}`}
      controls={
        <>
          <Slider
            label="K"
            name="forward gain G₁"
            def="Pure gain in the forward path."
            value={v.K}
            min={1}
            max={60}
            step={1}
            unit=""
            onChange={(x) => set('K', x)}
          />
          <Slider
            label="a"
            name="pole of G₂"
            def="G₂ = 1/(s + a)."
            value={v.a}
            min={0.2}
            max={5}
            step={0.1}
            unit=""
            onChange={(x) => set('a', x)}
          />
          <Slider
            label="b"
            name="pole of G₃"
            def="G₃ = 1/(s + b)."
            value={v.b}
            min={0.2}
            max={8}
            step={0.1}
            unit=""
            onChange={(x) => set('b', x)}
          />
          <Slider
            label="H_1"
            name="inner feedback"
            def="Feedback gain around G₂ only: moves G₂'s pole from −a to −(a + H₁)."
            value={v.h1}
            min={0}
            max={8}
            step={0.1}
            unit=""
            onChange={(x) => set('h1', x)}
          />
          <Slider
            label="H_2"
            name="outer feedback"
            def="Feedback gain around the whole forward path."
            value={v.h2}
            min={0}
            max={2}
            step={0.05}
            unit=""
            onChange={(x) => set('h2', x)}
          />
          <Note>
            Two ways give the same T: reduce the inner loop first (G₂ → G₂/(1+G₂H₁)), then the outer loop; or
            apply Mason's formula to the signal-flow graph — forward path G₁G₂G₃ with determinant Δ = 1 + G₂H₁
            + G₁G₂G₃H₂ (the two loops touch each other, so no product term). Inner feedback only shifts a
            pole; the outer loop changes the DC gain and damping.
          </Note>
        </>
      }
    />
  )
}
