import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L17Laplace() {
  const [v, set] = useVals({ R: 4, L: 1, C: 0.1, v0: 0, i0: 1, Vs: 5 }) // R Ω, L H, C F
  const a = v.R / (2 * v.L),
    w0 = 1 / Math.sqrt(v.L * v.C),
    disc = a * a - w0 * w0
  const dv0 = v.i0 / v.C,
    x0 = v.v0 - v.Vs // deviation from final value Vs
  const f = (t: number): number => {
    let nat: number
    if (disc > 1e-9) {
      const r = Math.sqrt(disc),
        s1 = -a + r,
        s2 = -a - r,
        A = (dv0 - s2 * x0) / (s1 - s2)
      nat = A * Math.exp(s1 * t) + (x0 - A) * Math.exp(s2 * t)
    } else if (disc < -1e-9) {
      const wd = Math.sqrt(-disc)
      nat = Math.exp(-a * t) * (x0 * Math.cos(wd * t) + ((dv0 + a * x0) / wd) * Math.sin(wd * t))
    } else nat = (x0 + (dv0 + a * x0) * t) * Math.exp(-a * t)
    return v.Vs + nat
  }
  const Tend = 8 / Math.max(a, 0.2),
    ts = Array.from({ length: 300 }, (_, i) => (i / 299) * Tend),
    ys = ts.map(f)
  const kind = disc > 1e-9 ? 'overdamped' : disc < -1e-9 ? 'underdamped' : 'critically damped'
  const poles: [number, number][] =
    disc >= 0
      ? [
          [-a + Math.sqrt(disc), 0],
          [-a - Math.sqrt(disc), 0],
        ]
      : [
          [-a, Math.sqrt(-disc)],
          [-a, -Math.sqrt(-disc)],
        ]
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const lw = W * 0.6
    plotBox(
      g,
      { x: 62, y: 24, w: lw - 70, h: H - 74 },
      [
        { x: ts, y: ys, color: C.blue, label: 'v_C(t) [V]' },
        { x: [0, Tend], y: [v.Vs, v.Vs], color: C.green, dash: [5, 4], label: 'final value V_s' },
      ],
      { xlabel: 't [s]' },
    )
    // s-plane
    const cx = lw + (W - lw) / 2,
      cy = H / 2,
      sc =
        Math.min((W - lw) / 2 - 20, H / 2 - 30) /
        Math.max(Math.hypot(a, Math.sqrt(Math.abs(disc))) * 1.3, w0 * 1.3, 1)
    g.strokeStyle = C.axis
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(lw + 10, cy)
    g.lineTo(W - 10, cy)
    g.moveTo(cx, 24)
    g.lineTo(cx, H - 20)
    g.stroke()
    g.strokeStyle = C.grid
    g.beginPath()
    g.arc(cx, cy, w0 * sc, 0, 2 * Math.PI)
    g.stroke()
    poles.forEach(([re, im]) => {
      const x = cx + re * sc,
        y = cy - im * sc
      g.strokeStyle = C.red
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(x - 6, y - 6)
      g.lineTo(x + 6, y + 6)
      g.moveTo(x + 6, y - 6)
      g.lineTo(x - 6, y + 6)
      g.stroke()
    })
    text(g, 's-plane (poles ×)', lw + 20, 20, C.text, 12)
    text(g, 'σ', W - 22, cy - 6, C.text, 12)
    text(g, 'jω', cx + 6, 38, C.text, 12)
  }
  return (
    <Lab2D
      title="Laplace analysis of a series RLC with initial conditions"
      sub="V_C(s) = [s v₀ + i₀/C + (R/L)v₀ + …] / (s² + (R/L)s + 1/LC)"
      draw={draw}
      readout={`s_{1,2}=${disc >= 0 ? `${fmt(-a + Math.sqrt(disc))},\\ ${fmt(-a - Math.sqrt(disc))}` : `${fmt(-a)}\\pm j${fmt(Math.sqrt(-disc))}`}\\quad \\alpha=${fmt(a)},\\ \\omega_0=${fmt(w0)}\\quad \\text{${kind}}`}
      controls={
        <>
          <Slider
            label="R"
            name="resistance"
            def="Series resistance; α = R/2L is the damping rate."
            value={v.R}
            min={0.2}
            max={20}
            step={0.2}
            unit=" Ω"
            onChange={(x) => set('R', x)}
          />
          <Slider
            label="L"
            name="inductance"
            def="Series inductance."
            value={v.L}
            min={0.2}
            max={5}
            step={0.1}
            unit=" H"
            onChange={(x) => set('L', x)}
          />
          <Slider
            label="C"
            name="capacitance"
            def="Capacitance."
            value={v.C}
            min={0.02}
            max={1}
            step={0.02}
            unit=" F"
            onChange={(x) => set('C', x)}
          />
          <Slider
            label="v_0"
            name="initial capacitor voltage"
            def="Voltage across C at t = 0 (an initial condition, which becomes a source in the s-domain)."
            value={v.v0}
            min={-10}
            max={10}
            step={0.5}
            unit=" V"
            onChange={(x) => set('v0', x)}
          />
          <Slider
            label="i_0"
            name="initial inductor current"
            def="Current through L at t = 0."
            value={v.i0}
            min={-5}
            max={5}
            step={0.25}
            unit=" A"
            onChange={(x) => set('i0', x)}
          />
          <Slider
            label="V_s"
            name="step input"
            def="DC source switched in at t = 0; the final capacitor voltage."
            value={v.Vs}
            min={0}
            max={10}
            step={0.5}
            unit=" V"
            onChange={(x) => set('Vs', x)}
          />
          <Note>
            In the s-domain a capacitor with v₀ is 1/(sC) in series with v₀/s, an inductor with i₀ is sL in
            series with L·i₀. The poles come from the denominator alone and set every term of the response (e^
            {'{'}s₁t{'}'}, e^{'{'}s₂t{'}'}); the initial conditions and source only change the amplitudes.
            Left-half-plane poles ⇒ decaying response.
          </Note>
        </>
      }
    />
  )
}
