import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, text } from '@shared/draw'

export default function L03PowerFactor() {
  const [P, setP] = useState(100),
    [pf1, setPf1] = useState(0.7),
    [pf2, setPf2] = useState(0.95),
    [V, setV] = useState(415)
  const t1 = Math.tan(Math.acos(pf1)),
    t2 = Math.tan(Math.acos(pf2))
  const Q1 = P * t1,
    Q2 = P * t2,
    Qc = Math.max(0, Q1 - Q2)
  const S1 = Math.hypot(P, Q1),
    S2 = Math.hypot(P, Q2)
  const I1 = (S1 * 1000) / (Math.sqrt(3) * V),
    I2 = (S2 * 1000) / (Math.sqrt(3) * V)
  const Cuf = ((Qc * 1000) / (3 * 2 * Math.PI * 50 * V * V)) * 1e6 // µF per phase, delta-connected: Qc/(3 ω V²) per phase
  const lossRed = (1 - (I2 / I1) ** 2) * 100
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const k = Math.min((w * 0.6) / Math.max(P, 1), (h * 0.7) / Math.max(Q1, 1)),
      ox = 60,
      oy = h - 60
    arrow(g, ox, oy, ox + P * k, oy, C.green, 3)
    text(g, `P = ${P} kW`, ox + (P * k) / 2, oy + 20, C.green, 13, 'center')
    arrow(g, ox + P * k, oy, ox + P * k, oy - Q1 * k, C.red, 3)
    text(g, `Q₁ = ${Q1.toFixed(0)} kVAr`, ox + P * k - 112, oy - (Q1 * k) / 2 - 30, C.red, 12)
    arrow(g, ox, oy, ox + P * k, oy - Q1 * k, C.orange, 3)
    text(g, `S₁ = ${S1.toFixed(0)} kVA  (cosφ₁ = ${pf1})`, ox + 10, oy - Q1 * k - 14, C.orange, 12)
    arrow(g, ox, oy, ox + P * k, oy - Q2 * k, C.cyan, 3)
    text(g, `S₂ = ${S2.toFixed(0)} kVA  (cosφ₂ = ${pf2})`, ox + (P * k) / 2 + 6, oy - Q2 * k - 20, C.cyan, 12)
    g.strokeStyle = C.blue
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(ox + P * k + 22, oy - Q1 * k)
    g.lineTo(ox + P * k + 22, oy - Q2 * k)
    g.stroke()
    text(g, `Qc = ${Qc.toFixed(0)} kVAr`, ox + P * k + 34, oy - ((Q1 + Q2) * k) / 2 + 20, C.blue, 12)
    text(
      g,
      `line current ${I1.toFixed(0)} A → ${I2.toFixed(0)} A    I²R loss −${lossRed.toFixed(0)} %`,
      60,
      28,
      C.text,
      13,
    )
  }
  return (
    <Lab2D
      title="Power-factor correction — power triangle"
      sub="a capacitor bank supplies the reactive power so the supply doesn't have to"
      draw={draw}
      readout={`Q_c=P(\\tan\\phi_1-\\tan\\phi_2)=${Qc.toFixed(0)}\\text{ kVAr}\\quad C=\\frac{Q_c}{3\\omega V^2}=${Cuf.toFixed(0)}\\ \\mu\\text{F/phase (Δ)}\\quad I:\\ ${I1.toFixed(0)}\\to${I2.toFixed(0)}\\text{ A}`}
      controls={
        <>
          <Slider
            label="P"
            value={P}
            min={20}
            max={500}
            step={10}
            unit=" kW"
            name="real power of the load"
            def="Active power, unchanged by the capacitors."
            onChange={setP}
          />
          <Slider
            label="cosφ₁"
            value={pf1}
            min={0.5}
            max={0.95}
            step={0.01}
            unit=""
            name="existing power factor"
            def="Lagging power factor of the plant before correction."
            onChange={setPf1}
          />
          <Slider
            label="cosφ₂"
            value={pf2}
            min={0.8}
            max={1}
            step={0.01}
            unit=""
            name="target power factor"
            def="Desired power factor after correction."
            onChange={setPf2}
          />
          <Slider
            label="V"
            value={V}
            min={230}
            max={11000}
            step={5}
            unit=" V"
            name="line voltage"
            def="Line-to-line voltage (three-phase)."
            onChange={setV}
          />
          <Note>
            Capacitors cancel part of the inductive reactive power Q, shrinking the apparent power S (and line
            current) while P stays the same. Smaller current means lower I²R loss, lower voltage drop and more
            spare capacity in cables and transformers — which is why utilities charge for poor power factor.
          </Note>
        </>
      }
    />
  )
}
