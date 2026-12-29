import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, line, text } from '@shared/draw'

/** Potential flow past a cylinder: uniform stream + doublet + free vortex (circulation Γ). */
export default function L04Flow() {
  const [U, setU] = useState(2)
  const [R, setR] = useState(0.8)
  const [G, setG] = useState(0)
  const [show, setShow] = useState<'stream' | 'cp'>('stream')
  const vel = (x: number, y: number): [number, number] => {
    const r2 = x * x + y * y
    const u = U * (1 - (R * R * (x * x - y * y)) / (r2 * r2)) + (G / (2 * Math.PI)) * (y / r2)
    const v = (-U * (2 * R * R * x * y)) / (r2 * r2) - (G / (2 * Math.PI)) * (x / r2)
    return [u, v]
  }
  const lift = 1.2 * U * G // rho = 1.2 kg/m^3 (air)
  const arg = G / (4 * Math.PI * U * R)
  const stag =
    Math.abs(arg) <= 1
      ? `\\theta_s=${((Math.asin(-arg) * 180) / Math.PI).toFixed(0)}^\\circ`
      : '\\text{stagnation point off the cylinder}'
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const sc = Math.min(W, H) / 9,
      cx = W / 2,
      cy = H / 2
    const P = (x: number, y: number): [number, number] => [cx + x * sc, cy - y * sc]
    // streamlines: seed on the left and integrate (RK2)
    for (let k = -14; k <= 14; k++) {
      const y0 = k * 0.28
      let x = -5.5,
        y = y0
      const pts: [number, number][] = []
      for (let n = 0; n < 900 && x < 5.5; n++) {
        if (x * x + y * y < R * R * 1.001) break
        pts.push(P(x, y))
        const [u1, v1] = vel(x, y),
          sp = Math.hypot(u1, v1) || 1,
          ds = 0.03
        const mx = x + ((u1 / sp) * ds) / 2,
          my = y + ((v1 / sp) * ds) / 2,
          [u2, v2] = vel(mx, my),
          sp2 = Math.hypot(u2, v2) || 1
        x += (u2 / sp2) * ds
        y += (v2 / sp2) * ds
      }
      line(g, pts, 'rgba(91,140,255,.55)', 1.4)
    }
    // animated tracer particles
    for (let k = 0; k < 90; k++) {
      let x = -5.5 + ((k * 37 + t * U * 0.8) % 11),
        y = (((k * 0.7548776662) % 1) - 0.5) * 8
      if (x * x + y * y < R * R) continue
      const [px, py] = P(x, y)
      g.fillStyle = C.cyan
      g.beginPath()
      g.arc(px, py, 1.8, 0, 7)
      g.fill()
    }
    g.fillStyle = '#e8c36a'
    g.beginPath()
    g.arc(cx, cy, R * sc, 0, 7)
    g.fill()
    // surface pressure coefficient: Cp = 1 - (V/U)^2; Cp>0 pushes in, Cp<0 sucks out
    if (show === 'cp') {
      for (let a = 0; a < 360; a += 10) {
        const th = (a * Math.PI) / 180,
          [u, v] = vel(R * Math.cos(th), R * Math.sin(th))
        const cp = 1 - (u * u + v * v) / (U * U),
          len = Math.min(70, Math.abs(cp) * 22)
        const [px, py] = P(R * Math.cos(th), R * Math.sin(th)),
          nx = Math.cos(th),
          ny = -Math.sin(th)
        if (cp > 0) arrow(g, px + nx * len, py + ny * len, px, py, C.red, 2, 5)
        else arrow(g, px, py, px + nx * len, py + ny * len, C.green, 2, 5)
      }
      text(g, 'red: pressure pushes in (Cp > 0) · green: suction pulls out (Cp < 0)', 12, H - 12, C.text)
    }
    arrow(g, 20, 28, 70, 28, C.orange, 3)
    text(g, 'U', 76, 32, C.orange, 13)
    if (G !== 0)
      arrow(g, W - 70, H / 2, W - 70, H / 2 - Math.sign(lift) * Math.min(80, Math.abs(lift) * 2.5), C.red, 4)
  }
  return (
    <Lab2D
      title="Potential flow past a cylinder — streamlines & lift"
      sub="uniform stream + doublet + vortex"
      animate
      draw={draw}
      readout={`\\psi=Ur\\sin\\theta\\Big(1-\\dfrac{R^2}{r^2}\\Big)-\\dfrac{\\Gamma}{2\\pi}\\ln r\\qquad \\text{Lift per metre: } L'=\\rho U\\Gamma=${lift.toFixed(1)}\\ \\text{N/m (air)}\\qquad ${stag}`}
      controls={
        <>
          <Slider
            label="U"
            value={U}
            min={0.5}
            max={5}
            step={0.1}
            unit=" m/s"
            name="free-stream speed"
            def="Speed of the undisturbed uniform flow far from the cylinder."
            onChange={setU}
          />
          <Slider
            label="R"
            value={R}
            min={0.3}
            max={1.4}
            step={0.05}
            unit=" m"
            name="cylinder radius"
            def="Radius of the cylinder, set by the doublet strength: κ = U R²."
            onChange={setR}
          />
          <Slider
            label="\Gamma"
            value={G}
            min={-12}
            max={12}
            step={0.5}
            unit=" m²/s"
            name="circulation"
            def="Strength of the vortex superposed on the flow. Positive = clockwise. It produces lift (Kutta–Joukowski)."
            onChange={setG}
          />
          <Btn on={show === 'stream'} onClick={() => setShow('stream')}>
            Streamlines
          </Btn>
          <Btn on={show === 'cp'} onClick={() => setShow('cp')}>
            Surface pressure
          </Btn>
          <Note>
            With Γ = 0 the flow is symmetric — no drag, no lift (d'Alembert's paradox). Add circulation: speed
            rises on one side, pressure drops, and the body is pushed sideways (Magnus effect). When |Γ| &gt;
            4πUR the stagnation point leaves the surface.
          </Note>
        </>
      }
    />
  )
}
