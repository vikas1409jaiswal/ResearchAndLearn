import { useState } from 'react'
import { Btn, Choice, Note } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

const GATES = {
  AND: (a: number, b: number) => a & b,
  OR: (a: number, b: number) => a | b,
  NAND: (a: number, b: number) => 1 - (a & b),
  NOR: (a: number, b: number) => 1 - (a | b),
  XOR: (a: number, b: number) => a ^ b,
  XNOR: (a: number, b: number) => 1 - (a ^ b),
}
type G = keyof typeof GATES
const EXPR: Record<G, string> = {
  AND: 'Y=A\\cdot B',
  OR: 'Y=A+B',
  NAND: 'Y=\\overline{A\\cdot B}',
  NOR: 'Y=\\overline{A+B}',
  XOR: 'Y=A\\oplus B=A\\bar B+\\bar AB',
  XNOR: 'Y=\\overline{A\\oplus B}=AB+\\bar A\\bar B',
}
export default function L02Gates() {
  const [gate, setGate] = useState<G>('NAND')
  const [A, setA] = useState(0)
  const [B, setB] = useState(1)
  const Y = GATES[gate](A, B)
  const draw = (g: CanvasRenderingContext2D, W: number) => {
    const cx = W / 2 - 40,
      cy = 120,
      col = (v: number) => (v ? C.green : '#64748b')
    g.lineWidth = 3
    g.strokeStyle = col(A)
    g.beginPath()
    g.moveTo(40, cy - 20)
    g.lineTo(cx - 40, cy - 20)
    g.stroke()
    text(g, `A=${A}`, 30, cy - 30, col(A), 14)
    g.strokeStyle = col(B)
    g.beginPath()
    g.moveTo(40, cy + 20)
    g.lineTo(cx - 40, cy + 20)
    g.stroke()
    text(g, `B=${B}`, 30, cy + 44, col(B), 14)
    g.strokeStyle = C.text
    g.fillStyle = '#1b2740'
    g.lineWidth = 2.5
    g.beginPath()
    if (gate === 'AND' || gate === 'NAND') {
      g.moveTo(cx - 40, cy - 40)
      g.lineTo(cx, cy - 40)
      g.arc(cx, cy, 40, -Math.PI / 2, Math.PI / 2)
      g.lineTo(cx - 40, cy + 40)
    } else {
      g.moveTo(cx - 45, cy - 40)
      g.quadraticCurveTo(cx + 15, cy - 40, cx + 45, cy)
      g.quadraticCurveTo(cx + 15, cy + 40, cx - 45, cy + 40)
      g.quadraticCurveTo(cx - 25, cy, cx - 45, cy - 40)
    }
    g.closePath()
    g.fill()
    g.stroke()
    if (gate === 'XOR' || gate === 'XNOR') {
      g.beginPath()
      g.moveTo(cx - 58, cy - 40)
      g.quadraticCurveTo(cx - 38, cy, cx - 58, cy + 40)
      g.stroke()
    }
    const bub = gate === 'NAND' || gate === 'NOR' || gate === 'XNOR'
    const ox = cx + (gate === 'AND' || gate === 'NAND' ? 40 : 45)
    if (bub) {
      g.beginPath()
      g.arc(ox + 6, cy, 6, 0, 7)
      g.stroke()
    }
    g.strokeStyle = col(Y)
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(ox + (bub ? 12 : 0), cy)
    g.lineTo(ox + 90, cy)
    g.stroke()
    text(g, `Y=${Y}`, ox + 96, cy + 5, col(Y), 16)
    text(g, gate, cx, cy + 6, C.text, 13, 'center')
    // truth table
    const x0 = W / 2 - 110,
      y0 = 215
    text(g, 'A', x0 + 20, y0, C.axis, 14, 'center')
    text(g, 'B', x0 + 80, y0, C.axis, 14, 'center')
    text(g, 'Y', x0 + 150, y0, C.axis, 14, 'center')
    for (let r = 0; r < 4; r++) {
      const a = r >> 1,
        b = r & 1,
        y = GATES[gate](a, b),
        cur = a === A && b === B
      if (cur) {
        g.fillStyle = 'rgba(91,140,255,.25)'
        g.fillRect(x0 - 10, y0 + 12 + r * 28, 200, 26)
      }
      text(g, String(a), x0 + 20, y0 + 32 + r * 28, C.text, 15, 'center')
      text(g, String(b), x0 + 80, y0 + 32 + r * 28, C.text, 15, 'center')
      text(g, String(y), x0 + 150, y0 + 32 + r * 28, y ? C.green : C.axis, 15, 'center')
    }
  }
  return (
    <Lab2D
      title="Logic gates & truth tables"
      sub="toggle the inputs; the row of the truth table lights up"
      draw={draw}
      readout={EXPR[gate]}
      controls={
        <>
          <Choice
            label="Logic gate"
            value={gate}
            options={(Object.keys(GATES) as G[]).map((k) => [k, k] as [G, string])}
            onChange={setGate}
          />
          <Btn on={!!A} onClick={() => setA(1 - A)}>
            A = {A}
          </Btn>
          <Btn on={!!B} onClick={() => setB(1 - B)}>
            B = {B}
          </Btn>
          <Note>
            NAND and NOR are <i>universal</i>: any Boolean function can be built from NANDs alone. XOR outputs
            1 when the inputs differ — it is the sum bit of a half adder. De Morgan: NOT(A·B) = Ā + B̄.
          </Note>
        </>
      }
    />
  )
}
