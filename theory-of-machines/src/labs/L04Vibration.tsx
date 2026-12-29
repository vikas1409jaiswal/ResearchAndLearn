import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L04Vibration() {
  const [m, setM] = useState(2),
    [k, setK] = useState(800),
    [c, setCc] = useState(10),
    [rr, setRr] = useState(0.8)
  const wn = Math.sqrt(k / m),
    cc = 2 * Math.sqrt(k * m),
    z = c / cc
  const wd = wn * Math.sqrt(Math.max(0, 1 - z * z))
  const x = (t: number) => {
    if (z < 1) return Math.exp(-z * wn * t) * (Math.cos(wd * t) + ((z * wn) / wd) * Math.sin(wd * t))
    if (z === 1) return Math.exp(-wn * t) * (1 + wn * t)
    const s = wn * Math.sqrt(z * z - 1),
      r1 = -z * wn + s,
      r2 = -z * wn - s
    return (r1 * Math.exp(r2 * t) - r2 * Math.exp(r1 * t)) / (r1 - r2)
  }
  const mag = (r: number) => 1 / Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2)
  const tmax = Math.min(6, Math.max(1, (3 / Math.max(0.2, Math.min(z, 1) * wn)) * 1.2, (6 * Math.PI) / wn))
  const ts: number[] = [],
    xv: number[] = [],
    env: number[] = [],
    rs: number[] = [],
    Ms: number[] = []
  for (let i = 0; i <= 300; i++) {
    const t = (tmax * i) / 300
    ts.push(t)
    xv.push(x(t))
    env.push(z < 1 ? Math.exp(-z * wn * t) : NaN)
  }
  for (let i = 0; i <= 150; i++) {
    const r = 0.01 + (3 * i) / 150
    rs.push(r)
    Ms.push(Math.min(mag(r), 6))
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number, tm: number) => {
    const t = tm % tmax,
      hh = (h - 120) / 2
    const left = 190,
      bw = w - left - 40
    const { X, Y } = plotBox(
      g,
      { x: left, y: 24, w: bw, h: hh },
      [
        { x: ts, y: xv, color: C.blue, label: 'free response x(t)/x₀' },
        ...(z < 1
          ? [
              { x: ts, y: env, color: C.axis, dash: [4, 4] },
              { x: ts, y: env.map((v) => -v), color: C.axis, dash: [4, 4] },
            ]
          : []),
      ],
      { xr: [0, tmax], yr: [-1.1, 1.1], xlabel: 't (s)' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(t), Y(x(t)), 6, 0, 7)
    g.fill()
    const { X: X2, Y: Y2 } = plotBox(
      g,
      { x: left, y: 24 + hh + 56, w: bw, h: hh },
      [{ x: rs, y: Ms, color: C.orange, label: 'forced response |X|/δst' }],
      { xr: [0, 3], yr: [0, 6], xlabel: 'frequency ratio r = ω/ωₙ' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X2(rr), Y2(Math.min(mag(rr), 6)), 6, 0, 7)
    g.fill()
    // mass-spring picture
    const mx = 90,
      top = 30,
      ground = 24 + hh + 30,
      yy = top + 70 + x(t) * 28
    g.strokeStyle = C.axis
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(mx - 40, top)
    g.lineTo(mx + 40, top)
    g.stroke()
    g.strokeStyle = C.text
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(mx - 14, top)
    for (let i = 0; i < 10; i++)
      g.lineTo(mx - 14 + (i % 2 ? -12 : 12), top + 10 + ((yy - top - 10) * (i + 1)) / 11)
    g.lineTo(mx - 14, yy)
    g.stroke()
    g.strokeStyle = C.red
    g.beginPath()
    g.moveTo(mx + 18, top)
    g.lineTo(mx + 18, top + (yy - top) * 0.45)
    g.stroke()
    g.strokeRect(mx + 11, top + (yy - top) * 0.45, 14, (yy - top) * 0.3)
    g.fillStyle = C.blue
    g.fillRect(mx - 28, yy, 56, 38)
    text(g, `m=${m} kg`, mx, yy + 24, '#fff', 11, 'center')
    text(g, 'k', mx - 40, top + 40, C.text, 11)
    text(g, 'c', mx + 30, top + 40, C.red, 11)
    void ground
  }
  const regime =
    z < 0.999 ? 'underdamped (oscillates)' : z <= 1.001 ? 'critically damped' : 'overdamped (no oscillation)'
  return (
    <Lab2D
      title="Single-degree-of-freedom vibration"
      sub="spring–mass–damper: free decay and forced-response magnification"
      animate
      draw={draw}
      readout={`\\omega_n=\\sqrt{k/m}=${wn.toFixed(1)}\\text{ rad/s}\\quad \\zeta=\\frac{c}{2\\sqrt{km}}=${z.toFixed(2)}\\ (\\text{${regime}})\\quad \\left|\\frac{X}{\\delta_{st}}\\right|_{r=${rr.toFixed(2)}}=${mag(rr).toFixed(2)}`}
      controls={
        <>
          <Slider
            label="m"
            value={m}
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
            name="mass"
            def="Vibrating mass."
            onChange={setM}
          />
          <Slider
            label="k"
            value={k}
            min={100}
            max={3000}
            step={50}
            unit=" N/m"
            name="spring stiffness"
            def="Spring constant; ωn = √(k/m)."
            onChange={setK}
          />
          <Slider
            label="c"
            value={c}
            min={0}
            max={150}
            step={1}
            unit=" N·s/m"
            name="damping coefficient"
            def="Viscous damper force per unit velocity. Critical value cc = 2√(km)."
            onChange={setCc}
          />
          <Slider
            label="r"
            value={rr}
            min={0.1}
            max={3}
            step={0.05}
            unit=""
            name="frequency ratio"
            def="Excitation frequency divided by natural frequency."
            onChange={setRr}
          />
          <Note>
            Damping ratio ζ sets the character: ζ &lt; 1 rings down, ζ = 1 returns fastest without overshoot,
            ζ &gt; 1 creeps back. At resonance (r = 1) the forced amplitude is 1/2ζ times the static
            deflection — so lightly damped machines must not run near their natural frequency.
          </Note>
        </>
      }
    />
  )
}
