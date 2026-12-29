import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L02Spring() {
  const [d, setD] = useState(4),
    [D, setDm] = useState(32),
    [N, setN] = useState(10),
    [F, setF] = useState(150)
  const G = 80e3,
    tauAllow = 600
  const Cc = D / d,
    Kw = (4 * Cc - 1) / (4 * Cc - 4) + 0.615 / Cc
  const tau = (Kw * 8 * F * D) / (Math.PI * d ** 3),
    k = (G * d ** 4) / (8 * D ** 3 * N),
    delta = F / k
  const solid = (N + 2) * d
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    // spring picture
    const x0 = 70,
      top = 40,
      bottom = h - 50,
      free = Math.min(h - 100, solid + 80),
      len = ((Math.max(solid, free - delta) * (bottom - top)) / Math.max(free, 1)) * 0.95
    const coils = N,
      coilW = 40
    g.strokeStyle = C.axis
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(x0 - 40, top)
    g.lineTo(x0 + 40, top)
    g.stroke()
    g.strokeStyle = tau > tauAllow ? C.red : C.orange
    g.lineWidth = Math.max(2, d)
    g.beginPath()
    g.moveTo(x0, top)
    for (let i = 0; i <= coils * 16; i++) {
      const t = i / (coils * 16)
      g.lineTo(x0 + coilW * Math.sin(t * coils * 2 * Math.PI), top + t * len)
    }
    g.stroke()
    g.fillStyle = C.blue
    g.fillRect(x0 - 28, top + len + 4, 56, 24)
    text(g, `${F} N`, x0, top + len + 22, '#fff', 12, 'center')
    text(
      g,
      solid > free - delta ? 'COILS CLASH (solid)' : `δ=${delta.toFixed(1)} mm`,
      x0 - 20,
      h - 18,
      solid > free - delta ? C.red : C.text,
      12,
    )
    // τ vs F plot
    const Fs: number[] = [],
      ts: number[] = []
    for (let f = 0; f <= 400; f += 10) {
      Fs.push(f)
      ts.push((Kw * 8 * f * D) / (Math.PI * d ** 3))
    }
    const pw = (w - 230) / 2
    const { X, Y } = plotBox(
      g,
      { x: 170, y: 30, w: pw, h: h - 100 },
      [
        { x: Fs, y: ts, color: C.orange, label: 'τ_max (MPa)' },
        { x: [0, 400], y: [tauAllow, tauAllow], color: C.red, dash: [5, 4], label: '' },
      ],
      { xr: [0, 400], yr: [0, 1200], xlabel: 'axial load F (N)', ylabel: 'shear stress (MPa)' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(Math.min(F, 400)), Y(Math.min(tau, 1200)), 6, 0, 7)
    g.fill()
    text(g, 'allowable 600 MPa', 180, Y(tauAllow) - 6, C.red, 11)
    const cs: number[] = [],
      kws: number[] = []
    for (let c = 3; c <= 16; c += 0.25) {
      cs.push(c)
      kws.push((4 * c - 1) / (4 * c - 4) + 0.615 / c)
    }
    const { X: X2, Y: Y2 } = plotBox(
      g,
      { x: 220 + pw, y: 30, w: pw, h: h - 100 },
      [{ x: cs, y: kws, color: C.cyan, label: 'Wahl factor K_w' }],
      { xr: [3, 16], yr: [1, 1.6], xlabel: 'spring index C = D/d', ylabel: 'K_w' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X2(Math.min(16, Math.max(3, Cc))), Y2(Math.min(1.6, Kw)), 6, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Helical compression spring"
      sub="Wahl-corrected shear stress, spring rate and deflection"
      draw={draw}
      readout={`C=\\frac{D}{d}=${Cc.toFixed(1)}\\quad K_w=${Kw.toFixed(3)}\\quad \\tau=K_w\\frac{8FD}{\\pi d^3}=${tau.toFixed(0)}\\ \\text{MPa}\\quad k=\\frac{Gd^4}{8D^3N}=${k.toFixed(1)}\\ \\text{N/mm}\\quad \\delta=${delta.toFixed(1)}\\ \\text{mm}`}
      controls={
        <>
          <Slider
            label="d"
            value={d}
            min={2}
            max={8}
            step={0.5}
            unit=" mm"
            name="wire diameter"
            def="Diameter of the spring wire; stress falls as d³."
            onChange={setD}
          />
          <Slider
            label="D"
            value={D}
            min={12}
            max={80}
            step={1}
            unit=" mm"
            name="mean coil diameter"
            def="Diameter measured to the centre of the wire."
            onChange={setDm}
          />
          <Slider
            label="N"
            value={N}
            min={3}
            max={25}
            step={1}
            unit=" coils"
            name="active coils"
            def="Number of coils that deflect; more coils → softer spring."
            onChange={setN}
          />
          <Slider
            label="F"
            value={F}
            min={10}
            max={400}
            step={10}
            unit=" N"
            name="axial load"
            def="Compressive force on the spring."
            onChange={setF}
          />
          <Note>
            Stiffness ∝ d⁴/(D³N) — a thicker wire stiffens the spring dramatically, a bigger coil diameter
            softens it. The Wahl factor accounts for direct shear plus curvature: it is large for small spring
            index (tight coils) — keep C between 4 and 12.
          </Note>
        </>
      }
    />
  )
}
