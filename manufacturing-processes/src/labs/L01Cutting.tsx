import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, line, text } from '@shared/draw'

export default function L01Cutting() {
  const [al, setAl] = useState(10),
    [mu, setMu] = useState(0.6),
    [t, setT] = useState(0.25),
    [b, setB] = useState(3),
    [V, setV] = useState(100)
  const tauS = 350 // MPa, workpiece shear strength
  const a = (al * Math.PI) / 180,
    be = Math.atan(mu)
  const phi = Math.max(0.12, Math.PI / 4 + a / 2 - be / 2) // Merchant
  const As = (b * t) / Math.sin(phi),
    Fs = tauS * As // N (MPa × mm²)
  const R = Fs / Math.cos(phi + be - a)
  const Fc = R * Math.cos(be - a),
    Ft = R * Math.sin(be - a)
  const r = Math.sin(phi) / Math.cos(phi - a),
    tc = t / r
  const P = (Fc * V) / 60 // W  (V in m/min)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    // --- left: orthogonal cutting geometry (tool moves left) ---
    const sc = 190,
      ox = w * 0.28,
      oy = h * 0.55,
      surf = oy - Math.min(t, 0.6) * sc * 1.2
    const S: [number, number] = [ox - (oy - surf) / Math.tan(phi), surf]
    const u: [number, number] = [Math.sin(a), -Math.cos(a)],
      Lc = 110
    g.fillStyle = '#26324a'
    g.beginPath()
    g.moveTo(10, surf)
    g.lineTo(S[0], surf)
    g.lineTo(ox, oy)
    g.lineTo(w * 0.5, oy)
    g.lineTo(w * 0.5, h - 20)
    g.lineTo(10, h - 20)
    g.closePath()
    g.fill()
    g.fillStyle = C.orange + '99'
    g.beginPath()
    g.moveTo(ox, oy)
    g.lineTo(S[0], S[1])
    g.lineTo(S[0] + u[0] * Lc, S[1] + u[1] * Lc)
    g.lineTo(ox + u[0] * Lc, oy + u[1] * Lc)
    g.closePath()
    g.fill()
    g.fillStyle = C.axis
    g.beginPath()
    g.moveTo(ox, oy)
    g.lineTo(ox + u[0] * 140, oy + u[1] * 140)
    g.lineTo(ox + u[0] * 140 + 90, oy + u[1] * 140)
    g.lineTo(ox + 90, oy + 20)
    g.closePath()
    g.fill()
    line(g, [[ox, oy], S], C.red, 3)
    text(g, 'shear plane', S[0] - 40, S[1] + 50, C.red, 12)
    text(g, 'chip', S[0] + 40, S[1] - 14, C.orange, 12)
    text(g, 'tool', ox + 50, oy - 60, '#fff', 12)
    text(
      g,
      `φ=${((phi * 180) / Math.PI).toFixed(1)}°  α=${al}°  chip ratio r=${r.toFixed(2)}`,
      20,
      26,
      C.text,
      13,
    )
    text(g, `uncut t=${t} mm → chip tc=${tc.toFixed(2)} mm`, 20, 46, C.axis, 12)
    // --- right: Merchant force circle ---
    const k = Math.min((w * 0.4) / Math.max(R, 1), (h * 0.6) / Math.max(R, 1)) * 0.8,
      cx0 = w * 0.55,
      cy0 = h * 0.62
    const Px = cx0 + Fc * k,
      Py = cy0 - Ft * k
    g.strokeStyle = '#3a4a6b'
    g.lineWidth = 1.5
    g.beginPath()
    g.arc((cx0 + Px) / 2, (cy0 + Py) / 2, (R * k) / 2, 0, 7)
    g.stroke()
    arrow(g, cx0, cy0, Px, Py, C.yellow, 3)
    text(g, 'R', (cx0 + Px) / 2 - 12, (cy0 + Py) / 2 - 8, C.yellow, 13)
    arrow(g, cx0, cy0, Px, cy0, C.green, 3)
    text(g, `Fc=${Fc.toFixed(0)} N`, (cx0 + Px) / 2, cy0 + 16, C.green, 12, 'center')
    arrow(g, Px, cy0, Px, Py, C.blue, 3)
    text(g, `Ft=${Ft.toFixed(0)} N`, Px + 8, (cy0 + Py) / 2, C.blue, 12)
    arrow(g, cx0, cy0, cx0 + Fs * Math.cos(phi) * k, cy0 - Fs * Math.sin(phi) * k, C.red, 2.5)
    text(
      g,
      `Fs=${Fs.toFixed(0)} N`,
      cx0 + Fs * Math.cos(phi) * k * 0.4 - 20,
      cy0 - Fs * Math.sin(phi) * k * 0.7 - 8,
      C.red,
      12,
    )
    text(g, 'Merchant force circle', cx0 - 10, 26, C.axis, 12)
  }
  return (
    <Lab2D
      title="Orthogonal metal cutting — Merchant's analysis"
      sub="shear angle, chip ratio, cutting forces and power (τs = 350 MPa workpiece)"
      draw={draw}
      readout={`\\phi=45^\\circ+\\frac{\\alpha}{2}-\\frac{\\beta}{2}=${((phi * 180) / Math.PI).toFixed(1)}^\\circ\\quad F_c=${Fc.toFixed(0)}\\text{ N}\\quad F_t=${Ft.toFixed(0)}\\text{ N}\\quad P_c=F_cV=${(P / 1000).toFixed(2)}\\text{ kW}`}
      controls={
        <>
          <Slider
            label="α"
            value={al}
            min={-10}
            max={30}
            step={1}
            unit="°"
            name="rake angle"
            def="Angle of the tool's rake face from the perpendicular to the cut surface; positive rake eases chip flow."
            onChange={setAl}
          />
          <Slider
            label="μ"
            value={mu}
            min={0.2}
            max={1.2}
            step={0.05}
            unit=""
            name="tool–chip friction coefficient"
            def="Friction between chip and rake face; β = tan⁻¹μ is the friction angle."
            onChange={setMu}
          />
          <Slider
            label="t"
            value={t}
            min={0.05}
            max={0.6}
            step={0.05}
            unit=" mm"
            name="uncut chip thickness"
            def="Feed per revolution in turning: the thickness before cutting."
            onChange={setT}
          />
          <Slider
            label="b"
            value={b}
            min={1}
            max={6}
            step={0.5}
            unit=" mm"
            name="width of cut"
            def="Depth of cut in turning."
            onChange={setB}
          />
          <Slider
            label="V"
            value={V}
            min={20}
            max={300}
            step={10}
            unit=" m/min"
            name="cutting speed"
            def="Speed of the work past the tool tip."
            onChange={setV}
          />
          <Note>
            More positive rake and less friction → larger shear angle φ, thinner chip, smaller shear-plane
            area and lower cutting force. Merchant's rule φ = 45° + α/2 − β/2 comes from minimising work (see
            derivation). The force circle shows all components are chords of one circle of diameter R.
          </Note>
        </>
      }
    />
  )
}
