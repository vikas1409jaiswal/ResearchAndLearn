import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { bracketFrame, impactFactor } from '../lib/failure.ts'

export default function L12Energy() {
  const [v, set] = useVals({ P: 2, F: 0, H: 2, a: 1.5, EI: 2000, h: 0.05 })
  const f = bracketFrame(v.P, v.F, v.H, v.a, v.EI)
  // The weight P dropped on the arm's end: the structure answers with its vertical flexibility there
  const still = f.flex.vv * v.P
  const factor = impactFactor(v.h, still)
  const U = (v.P * f.down + v.F * f.across) / 2 // kN·m

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const narrow = W < 500 // the curve goes under the frame
    const wide = narrow ? W : W * 0.45
    const tall = narrow ? H / 2 : H
    const scale = Math.min((wide - 90) / (v.a * 1.2), (tall - 70) / (v.H * 1.25))
    const most = Math.max(Math.abs(f.down), Math.abs(f.across), 1e-9)
    const times = most > 1e-6 ? Math.max(1, Math.round(0.3 / most)) : 1
    const x0 = 50,
      y0 = tall - 20
    const X = (x: number) => x0 + x * scale,
      Y = (y: number) => y0 - y * scale
    const shape = (k: number, color: string, width: number) => {
      g.strokeStyle = color
      g.lineWidth = width
      g.beginPath()
      lin(0, v.H, 30).forEach((s, i) => (i ? g.lineTo(X(k * f.column(s)), Y(s)) : g.moveTo(X(0), Y(0))))
      for (const x of lin(0, v.a, 30)) g.lineTo(X(x + k * f.column(v.H)), Y(v.H - k * f.arm(x)))
      g.stroke()
    }
    shape(0, C.axis, 1.5)
    shape(times, C.blue, 4)
    g.fillStyle = C.axis
    g.fillRect(x0 - 24, y0, 48, 8)
    const tx = X(v.a + times * f.across),
      ty = Y(v.H - times * f.down)
    if (v.P > 0) arrow(g, tx, ty - 45, tx, ty - 4, C.orange, 3)
    if (v.F !== 0) arrow(g, tx, ty, tx + Math.sign(v.F) * 40, ty, C.green, 3)
    text(g, `deflection drawn ×${times}`, x0 - 20, 20, C.text, 12)
    const rs = lin(0, 0.5, 100)
    const factors = rs.map((h) => (still > 0 ? impactFactor(h, still) : 1))
    const { X: px, Y: py } = plotBox(
      g,
      narrow
        ? { x: 50, y: tall + 20, w: W - 70, h: H - tall - 60 }
        : { x: wide + 56, y: 30, w: W - wide - 80, h: H - 90 },
      [{ x: rs, y: factors, color: C.orange, label: 'impact factor' }],
      { xlabel: 'drop height h (m)', xr: [0, 0.5], yr: [0, Math.max(...factors) * 1.15] },
    )
    if (still > 0) {
      g.fillStyle = C.red
      g.beginPath()
      g.arc(px(v.h), py(factor), 5, 0, 2 * Math.PI)
      g.fill()
    }
  }
  return (
    <Lab2D
      title="Energy methods — a bent frame and a falling weight"
      sub="column of height H, arm of length a; deflections from Castigliano's theorem"
      draw={draw}
      readout={`\\delta_v=${fmt(f.down * 1000, 2)},\\ \\delta_h=${fmt(f.across * 1000, 2)}\\ \\text{mm}\\quad U=${fmt(U * 1000, 1)}\\ \\text{J}\\quad \\text{impact factor}=${still > 0 ? fmt(factor, 2) : '\\text{--}'}\\quad \\delta_{max}=${fmt(still > 0 ? factor * still * 1000 : 0, 1)}\\ \\text{mm}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="P"
            label="P"
            name="vertical load"
            def="Downward load at the end of the arm; also the weight that is dropped."
            min={0}
            max={10}
            step={0.2}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="F"
            label="F"
            name="sideways force"
            def="Horizontal force at the end of the arm, away from the column."
            min={-5}
            max={5}
            step={0.2}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="H"
            label="H"
            name="column height"
            def="Height of the fixed column."
            min={0.5}
            max={3}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="a"
            label="a"
            name="arm length"
            def="Length of the horizontal arm."
            min={0.5}
            max={2.5}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="EI"
            label="EI"
            name="flexural rigidity"
            def="The same for column and arm."
            min={500}
            max={8000}
            step={100}
            unit=" kN·m²"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label="h"
            name="drop height"
            def="The weight P falls this far before touching the arm."
            min={0}
            max={0.5}
            step={0.01}
            unit=" m"
          />
          <Note>
            The impact figures are for the weight P dropped alone, without F. The drawing shows the static
            shape under both loads.
          </Note>
        </>
      }
    />
  )
}
