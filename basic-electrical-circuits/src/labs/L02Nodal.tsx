import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { comp, dot, gnd } from '@shared/circuit'
import { C, text } from '@shared/draw'

/** One essential node: V1 —R1— N —R2— V2, N —R3— ground, current source Is into N. */
export default function L02Nodal() {
  const [V1, setV1] = useState(12)
  const [V2, setV2] = useState(5)
  const [Is, setIs] = useState(2)
  const [R1, setR1] = useState(4)
  const [R2, setR2] = useState(6)
  const [R3, setR3] = useState(3)
  const G1 = 1 / R1,
    G2 = 1 / R2,
    G3 = 1 / R3
  const Vn = (V1 * G1 + V2 * G2 + Is) / (G1 + G2 + G3)
  const i1 = (V1 - Vn) * G1,
    i2 = (V2 - Vn) * G2,
    i3 = Vn * G3
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const cx = W / 2,
      yn = H * 0.42,
      yb = H - 70
    comp(g, 'V', 80, yb - 20, 80, yn, `${V1} V`, C.orange, -1)
    comp(g, 'R', 80, yn, cx - 40, yn, `R₁ ${R1} Ω`, C.text, -1)
    comp(g, 'wire', cx - 40, yn, cx, yn)
    comp(g, 'V', W - 80, yb - 20, W - 80, yn, `${V2} V`, C.orange, 1)
    comp(g, 'R', W - 80, yn, cx + 40, yn, `R₂ ${R2} Ω`, C.text, -1)
    comp(g, 'wire', cx + 40, yn, cx, yn)
    comp(g, 'R', cx, yn, cx, yb - 20, `R₃ ${R3} Ω`, C.text, 1)
    const xi = cx + 130
    comp(g, 'wire', cx, yn, xi, yn)
    comp(g, 'I', xi, yb - 20, xi, yn, `I_s ${Is} A`, C.green, 1)
    comp(g, 'wire', 80, yb - 20, W - 80, yb - 20)
    gnd(g, cx, yb - 20)
    dot(g, xi, yn)
    dot(g, xi, yb - 20)
    dot(g, cx, yn, C.red, 6)
    text(g, `V_N = ${Vn.toFixed(3)} V`, cx + 12, yn - 10, C.red, 14)
    text(g, `i₁ = ${i1.toFixed(2)} A →`, 100, yn + 50, C.yellow)
    text(g, `← i₂ = ${i2.toFixed(2)} A`, W - 100, yn + 50, C.yellow, 12, 'right')
    text(g, `i₃ = ${i3.toFixed(2)} A ↓`, cx + 14, yn + 70, C.yellow)
  }
  return (
    <Lab2D
      title="Nodal analysis — one unknown node voltage"
      sub="KCL at the centre node"
      draw={draw}
      readout={`\\dfrac{V_N-V_1}{R_1}+\\dfrac{V_N-V_2}{R_2}+\\dfrac{V_N}{R_3}=I_s\\ \\Rightarrow\\ V_N=\\dfrac{V_1/R_1+V_2/R_2+I_s}{1/R_1+1/R_2+1/R_3}=${Vn.toFixed(3)}\\ \\text{V}\\qquad i_1+i_2+I_s=i_3\\ \\checkmark`}
      controls={
        <>
          <Slider
            label="V_1"
            value={V1}
            min={-20}
            max={20}
            unit=" V"
            name="source 1"
            def="Left battery voltage."
            onChange={setV1}
          />
          <Slider
            label="V_2"
            value={V2}
            min={-20}
            max={20}
            unit=" V"
            name="source 2"
            def="Right battery voltage."
            onChange={setV2}
          />
          <Slider
            label="I_s"
            value={Is}
            min={-5}
            max={5}
            step={0.1}
            unit=" A"
            name="current source"
            def="Current source injecting current into the centre node."
            onChange={setIs}
          />
          <Slider
            label="R_1"
            value={R1}
            min={1}
            max={20}
            unit=" Ω"
            name="R₁"
            def="Left resistor."
            onChange={setR1}
          />
          <Slider
            label="R_2"
            value={R2}
            min={1}
            max={20}
            unit=" Ω"
            name="R₂"
            def="Right resistor."
            onChange={setR2}
          />
          <Slider
            label="R_3"
            value={R3}
            min={1}
            max={20}
            unit=" Ω"
            name="R₃"
            def="Resistor to ground."
            onChange={setR3}
          />
          <Note>
            Write KCL as sum of conductance × voltage differences. With n essential nodes you solve n−1
            equations, G v = i. Here n = 2, so a single equation does it.
          </Note>
        </>
      }
    />
  )
}
