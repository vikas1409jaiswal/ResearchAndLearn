import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, text } from '@shared/draw'

export default function L01Charges() {
  const [q1, setQ1] = useState(2),
    [q2, setQ2] = useState(-2),
    [sep, setSep] = useState(3)
  const k = 8.99 // ×10⁹ N m²/C², charges in nC, distances in m → potential in V
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const sc = Math.min(w, h * 1.4) / 12,
      cx = w / 2,
      cy = h / 2
    const ch = [
      { q: q1, x: -sep / 2, y: 0 },
      { q: q2, x: sep / 2, y: 0 },
    ]
    const field = (x: number, y: number) => {
      let V = 0,
        ex = 0,
        ey = 0
      for (const c of ch) {
        const dx = x - c.x,
          dy = y - c.y,
          r2 = dx * dx + dy * dy + 0.02,
          r = Math.sqrt(r2)
        V += (k * c.q) / r
        ex += (k * c.q * dx) / (r2 * r)
        ey += (k * c.q * dy) / (r2 * r)
      }
      return { V, ex, ey }
    }
    // potential heat-map
    const cell = 6
    for (let px = 0; px < w; px += cell)
      for (let py = 0; py < h; py += cell) {
        const { V } = field((px + cell / 2 - cx) / sc, -(py + cell / 2 - cy) / sc),
          a = Math.min(0.85, Math.abs(V) / 40)
        g.fillStyle = V > 0 ? `rgba(255,85,96,${a})` : `rgba(91,140,255,${a})`
        g.fillRect(px, py, cell, cell)
      }
    // field vectors
    for (let x = -5.5; x <= 5.5; x += 1)
      for (let y = -3.5; y <= 3.5; y += 1) {
        if (ch.some((c) => Math.hypot(x - c.x, y - c.y) < 0.5)) continue
        const { ex, ey } = field(x, y),
          m = Math.hypot(ex, ey),
          L = Math.min(26, 8 + Math.log10(m + 1) * 12)
        if (m < 1e-3) continue
        const X = cx + x * sc,
          Y = cy - y * sc
        arrow(
          g,
          X - ((ex / m) * L) / 2,
          Y + ((ey / m) * L) / 2,
          X + ((ex / m) * L) / 2,
          Y - ((ey / m) * L) / 2,
          C.text + 'bb',
          1.5,
          5,
        )
      }
    for (const c of ch) {
      g.fillStyle = c.q >= 0 ? C.red : C.blue
      g.beginPath()
      g.arc(cx + c.x * sc, cy - c.y * sc, 10 + Math.abs(c.q) * 1.5, 0, 7)
      g.fill()
      text(g, c.q >= 0 ? '+' : '−', cx + c.x * sc, cy - c.y * sc + 5, '#fff', 16, 'center')
    }
    const mid = field(0, 0)
    text(
      g,
      `E at midpoint = ${Math.hypot(mid.ex, mid.ey).toFixed(1)} V/m,  V = ${mid.V.toFixed(1)} V`,
      14,
      24,
      C.text,
      13,
    )
  }
  const F = (k * Math.abs(q1 * q2)) / (sep * sep) // nN·… in 1e-9*1e-9*1e9 = nN
  return (
    <Lab2D
      title="Electric field and potential of two point charges"
      sub="arrows: direction of E; shading: potential V (red +, blue −)"
      draw={draw}
      readout={`E=\\frac{1}{4\\pi\\varepsilon_0}\\sum\\frac{q_i}{r_i^2}\\hat r_i\\quad F=\\frac{kq_1q_2}{d^2}=${F.toFixed(2)}\\text{ nN}\\ (${q1 * q2 < 0 ? '\\text{attractive}' : q1 * q2 > 0 ? '\\text{repulsive}' : '0'})`}
      controls={
        <>
          <Slider
            label="q_1"
            value={q1}
            min={-5}
            max={5}
            step={0.5}
            unit=" nC"
            name="left charge"
            def="Charge of the left particle in nanocoulombs."
            onChange={setQ1}
          />
          <Slider
            label="q_2"
            value={q2}
            min={-5}
            max={5}
            step={0.5}
            unit=" nC"
            name="right charge"
            def="Charge of the right particle in nanocoulombs."
            onChange={setQ2}
          />
          <Slider
            label="d"
            value={sep}
            min={1}
            max={8}
            step={0.5}
            unit=" m"
            name="separation"
            def="Distance between the two charges."
            onChange={setSep}
          />
          <Note>
            Make q₁ = −q₂ for a dipole: field lines leave + and enter −, and E is strongest between them. Set
            equal charges and E vanishes at the midpoint (a saddle point). Field points down the potential
            gradient: E = −∇V.
          </Note>
        </>
      }
    />
  )
}
