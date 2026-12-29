import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L07Resultant() {
  const [v, set] = useVals({ F1: 10, F2: -6, F3: 8, x3: 7, Cm: 0 })
  const xs = [1, 4, v.x3],
    Fs = [v.F1, v.F2, v.F3] // kN, positive downward
  const Rr = Fs.reduce((a, b) => a + b, 0)
  const Mo = Fs.reduce((a, f, i) => a + f * xs[i], 0) + v.Cm // clockwise positive about O (left end)
  const xbar = Math.abs(Rr) > 1e-6 ? Mo / Rr : NaN
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const x0 = 60,
      Lx = W - 120,
      sc = Lx / 10,
      y0 = H / 2
    g.fillStyle = '#2b3a5c'
    g.fillRect(x0, y0 - 6, Lx, 12)
    text(g, 'O', x0 - 14, y0 + 4, C.text, 13)
    for (let k = 0; k <= 10; k++) text(g, String(k), x0 + k * sc - 3, y0 + 26, C.axis, 11)
    Fs.forEach((f, i) => {
      const X = x0 + xs[i] * sc,
        len = Math.min(120, Math.abs(f) * 9)
      if (Math.abs(f) > 0.01) {
        arrow(g, X, f > 0 ? y0 - 6 - len : y0 + 6 + len, X, f > 0 ? y0 - 6 : y0 + 6, C.blue, 3, 10)
        text(g, `${f} kN`, X - 18, f > 0 ? y0 - 12 - len : y0 + 24 + len, C.blue, 12)
      }
    })
    if (Math.abs(v.Cm) > 0.01)
      text(g, `couple ${v.Cm} kN·m ${v.Cm > 0 ? '↻' : '↺'}`, x0 + 5 * sc - 40, y0 - 150, C.purple, 13)
    if (Number.isFinite(xbar) && xbar > -2 && xbar < 12) {
      const X = x0 + xbar * sc,
        len = Math.min(150, Math.abs(Rr) * 9 + 20)
      arrow(g, X, Rr > 0 ? y0 - 6 - len : y0 + 6 + len, X, Rr > 0 ? y0 - 6 : y0 + 6, C.red, 4, 12)
      text(
        g,
        `R = ${Rr.toFixed(1)} kN at x = ${xbar.toFixed(2)} m`,
        X - 60,
        Rr > 0 ? y0 - 12 - len : y0 + 28 + len,
        C.red,
        13,
      )
    } else
      text(
        g,
        Math.abs(Rr) < 1e-6 ? 'ΣF = 0 : the system reduces to a pure couple' : 'resultant lies off the beam',
        60,
        H - 30,
        C.red,
        13,
      )
  }
  return (
    <Lab2D
      title="Resultant of a force system"
      sub="replace forces and couples by one force at the location that gives the same moment (Varignon)"
      draw={draw}
      readout={`R=\\sum F=${fmt(Rr, 2)}\\ \\text{kN}\\quad M_O=\\sum Fx+C=${fmt(Mo, 2)}\\ \\text{kN·m}\\quad \\bar x=\\dfrac{M_O}{R}=${Number.isFinite(xbar) ? fmt(xbar, 2) : '\\infty'}\\ \\text{m}`}
      controls={
        <>
          <Slider
            label="F_1"
            name="force at x = 1 m"
            def="Downward positive."
            value={v.F1}
            min={-15}
            max={15}
            step={1}
            unit=" kN"
            onChange={(q) => set('F1', q)}
          />
          <Slider
            label="F_2"
            name="force at x = 4 m"
            def="Downward positive."
            value={v.F2}
            min={-15}
            max={15}
            step={1}
            unit=" kN"
            onChange={(q) => set('F2', q)}
          />
          <Slider
            label="F_3"
            name="force at x₃"
            def="Downward positive."
            value={v.F3}
            min={-15}
            max={15}
            step={1}
            unit=" kN"
            onChange={(q) => set('F3', q)}
          />
          <Slider
            label="x_3"
            name="position of F₃"
            def="Distance of the third force from O."
            value={v.x3}
            min={5}
            max={10}
            step={0.5}
            unit=" m"
            onChange={(q) => set('x3', q)}
          />
          <Slider
            label="C"
            name="applied couple"
            def="Pure moment (clockwise positive); it does not change the force sum, only the moment."
            value={v.Cm}
            min={-30}
            max={30}
            step={1}
            unit=" kN·m"
            onChange={(q) => set('Cm', q)}
          />
          <Note>
            Any system of coplanar forces is equivalent to one resultant force R = ΣF acting along the line x̄
            = M_O/R, where M_O is the total moment about a chosen point (Varignon’s theorem: the moment of the
            resultant equals the sum of the moments). A couple is a free vector: it has the same moment about
            every point, and moves the resultant sideways without changing its size. If ΣF = 0 but M ≠ 0 only
            a couple remains.
          </Note>
        </>
      }
    />
  )
}
