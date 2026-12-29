import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

const g0 = 9.81
export default function L17Turbomachine() {
  const [v, set] = useVals({ N: 1450, r2: 0.15, b2: 0.02, beta: 25, Q: 0.05 })
  const w = (v.N * 2 * Math.PI) / 60,
    u2 = w * v.r2,
    be = (v.beta * Math.PI) / 180
  const Vr = v.Q / (2 * Math.PI * v.r2 * v.b2),
    Vt = u2 - Vr / Math.tan(be),
    Vabs = Math.hypot(Vr, Vt)
  const H = (u2 * Vt) / g0,
    P = 1000 * g0 * v.Q * H
  const Hq = (Q: number, b: number) => (u2 * (u2 - Q / (2 * Math.PI * v.r2 * v.b2) / Math.tan(b))) / g0
  const Qs = Array.from({ length: 40 }, (_, i) => (i / 39) * 0.12)
  const draw = (g: CanvasRenderingContext2D, W: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, h)
    // velocity triangle (outlet)
    const sc = Math.min(W * 0.4, 260) / Math.max(u2, 5),
      x0 = 40,
      y0 = h * 0.55
    const A: [number, number] = [x0, y0],
      B: [number, number] = [x0 + u2 * sc, y0]
    const Cp: [number, number] = [x0 + Vt * sc, y0 - Vr * sc]
    arrow(g, A[0], A[1], B[0], B[1], C.green, 3, 10)
    text(g, `u₂ = ${u2.toFixed(1)} m/s`, (A[0] + B[0]) / 2 - 30, y0 + 18, C.green, 12)
    arrow(g, A[0], A[1], Cp[0], Cp[1], C.red, 3, 10)
    text(g, `V₂ = ${Vabs.toFixed(1)}`, Cp[0] / 2 + A[0] / 2 - 10, (Cp[1] + A[1]) / 2 - 10, C.red, 12)
    arrow(g, Cp[0], Cp[1], B[0], B[1], C.orange, 2, 9)
    text(g, `W₂ (relative)`, (Cp[0] + B[0]) / 2 + 6, (Cp[1] + B[1]) / 2, C.orange, 12)
    g.setLineDash([4, 4])
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(Cp[0], Cp[1])
    g.lineTo(Cp[0], y0)
    g.stroke()
    g.setLineDash([])
    text(g, `V_r2 = ${Vr.toFixed(2)}`, Cp[0] + 6, (Cp[1] + y0) / 2, C.text, 11)
    text(g, `V_θ2 = ${Vt.toFixed(1)}`, (A[0] + Cp[0]) / 2 - 24, y0 + 36, C.cyan, 12)
    text(g, 'outlet velocity triangle', 40, 28, C.text, 13)
    const bx = W * 0.5
    plotBox(
      g,
      { x: bx + 50, y: 30, w: W - bx - 70, h: h - 90 },
      [
        { x: Qs, y: Qs.map((q) => Hq(q, (25 * Math.PI) / 180)), color: C.blue, label: 'backward β=25°' },
        { x: Qs, y: Qs.map((q) => Hq(q, Math.PI / 2)), color: C.green, label: 'radial β=90°' },
        { x: Qs, y: Qs.map((q) => Hq(q, (155 * Math.PI) / 180)), color: C.red, label: 'forward β=155°' },
        { x: [v.Q], y: [H], color: C.yellow, label: 'operating point' },
      ],
      { xlabel: 'Q [m³/s]', ylabel: 'ideal head H [m]' },
    )
  }
  return (
    <Lab2D
      title="Turbomachinery: Euler equation and the outlet velocity triangle"
      sub="H = u₂ V_θ2 / g (no inlet swirl)"
      draw={draw}
      readout={`u_2=${fmt(u2, 1)}\\ \\text{m/s}\\quad V_{r2}=\\frac{Q}{2\\pi r_2b_2}=${fmt(Vr, 2)}\\quad V_{\\theta2}=u_2-\\frac{V_{r2}}{\\tan\\beta_2}=${fmt(Vt, 1)}\\quad H=${fmt(H, 1)}\\ \\text{m}\\quad P=${fmt(P / 1000, 2)}\\ \\text{kW}`}
      controls={
        <>
          <Slider
            label="N"
            name="speed"
            def="Impeller speed in revolutions per minute."
            value={v.N}
            min={500}
            max={3000}
            step={50}
            unit=" rpm"
            onChange={(x) => set('N', x)}
          />
          <Slider
            label="r_2"
            name="outlet radius"
            def="Radius of the impeller at the blade tips."
            value={v.r2}
            min={0.05}
            max={0.4}
            step={0.01}
            unit=" m"
            onChange={(x) => set('r2', x)}
          />
          <Slider
            label="b_2"
            name="outlet width"
            def="Axial width of the impeller at the outlet."
            value={v.b2}
            min={0.005}
            max={0.06}
            step={0.005}
            unit=" m"
            onChange={(x) => set('b2', x)}
          />
          <Slider
            label="\beta_2"
            name="blade angle"
            def="Blade angle measured from the tangent (backward-curved < 90°, radial = 90°, forward-curved > 90°)."
            value={v.beta}
            min={10}
            max={170}
            unit="°"
            onChange={(x) => set('beta', x)}
          />
          <Slider
            label="Q"
            name="flow rate"
            def="Volume flow through the impeller."
            value={v.Q}
            min={0.005}
            max={0.12}
            step={0.005}
            unit=" m³/s"
            onChange={(x) => set('Q', x)}
          />
          <Note>
            Backward-curved blades give a head that falls with flow (stable, efficient — used in practice).
            Forward-curved blades give a rising ideal-head curve and a big exit velocity (kinetic energy that
            is hard to convert to pressure). This is the ideal (Euler) head; real pumps lose some to friction
            and slip.
          </Note>
        </>
      }
    />
  )
}
