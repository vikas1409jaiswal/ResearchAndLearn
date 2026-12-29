import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

export default function L04Adder() {
  const [A, setA] = useState(11)
  const [B, setB] = useState(6)
  const [sub, setSub] = useState(false)
  const Bx = sub ? ~B & 15 : B,
    cin0 = sub ? 1 : 0
  const bits = [0, 1, 2, 3].map((i) => ({ a: (A >> i) & 1, b: (Bx >> i) & 1 }))
  let c = cin0
  const fa = bits.map(({ a, b }) => {
    const s = a ^ b ^ c,
      co = (a & b) | (c & (a ^ b))
    const r = { a, b, ci: c, s, co }
    c = co
    return r
  })
  const S = fa.reduce((v, x, i) => v | (x.s << i), 0),
    cout = fa[3].co
  const ovf = ((A >> 3) & 1) === ((Bx >> 3) & 1) && ((S >> 3) & 1) !== ((A >> 3) & 1)
  const draw = (g: CanvasRenderingContext2D, W: number) => {
    const bw = 84,
      gap = (W - 4 * bw) / 5,
      y = 120,
      col = (v: number) => (v ? C.green : '#64748b')
    fa.forEach((_, k) => {
      const i = 3 - k
      const f = fa[i],
        bx = gap + k * (bw + gap)
      g.fillStyle = '#1b2740'
      g.strokeStyle = C.blue
      g.lineWidth = 2
      g.fillRect(bx, y, bw, 90)
      g.strokeRect(bx, y, bw, 90)
      text(g, `FA${i}`, bx + bw / 2, y + 36, C.text, 15, 'center')
      text(g, `Σ  Cout`, bx + bw / 2, y + 62, C.axis, 11, 'center')
      text(g, `A${i}=${f.a}`, bx + 20, y - 28, col(f.a), 13, 'center')
      text(g, `B${i}=${f.b}`, bx + bw - 20, y - 28, col(f.b), 13, 'center')
      g.strokeStyle = col(f.a)
      g.lineWidth = 2.5
      g.beginPath()
      g.moveTo(bx + 20, y - 18)
      g.lineTo(bx + 20, y)
      g.stroke()
      g.strokeStyle = col(f.b)
      g.beginPath()
      g.moveTo(bx + bw - 20, y - 18)
      g.lineTo(bx + bw - 20, y)
      g.stroke()
      g.strokeStyle = col(f.s)
      g.beginPath()
      g.moveTo(bx + bw / 2, y + 90)
      g.lineTo(bx + bw / 2, y + 120)
      g.stroke()
      text(g, `S${i}=${f.s}`, bx + bw / 2, y + 138, col(f.s), 15, 'center')
      // carry in from the right neighbour (i-1 is on the right)
      const nx = bx + bw + gap
      g.strokeStyle = col(f.ci)
      g.beginPath()
      g.moveTo(nx, y + 45)
      g.lineTo(bx + bw, y + 45)
      g.stroke()
      text(g, `c${i}=${f.ci}`, bx + bw + gap / 2, y + 38, col(f.ci), 12, 'center')
    })
    text(g, `Cin=${cin0}`, W - gap + 6, y + 38, col(cin0), 12, 'center')
    text(g, `Cout=${cout}`, gap - 4, y + 38, col(cout), 13, 'right')
    text(
      g,
      `${sub ? 'A − B' : 'A + B'} = ${sub ? A - B : A + B}   →   result ${S} ${sub ? '' : `(carry ${cout})`}${ovf ? '   ⚠ signed overflow' : ''}`,
      W / 2,
      310,
      C.yellow,
      15,
      'center',
    )
  }
  return (
    <Lab2D
      title="4-bit ripple-carry adder / subtractor"
      sub="carry ripples from the LSB (right) to the MSB (left)"
      draw={draw}
      readout={`s_i=a_i\\oplus b_i\\oplus c_i\\qquad c_{i+1}=a_ib_i+c_i(a_i\\oplus b_i)\\qquad ${A}\\,${sub ? '-' : '+'}\\,${B}=${sub ? A - B : A + B}\\ \\Rightarrow\\ S=${S.toString(2).padStart(4, '0')}_2,\\ C_{out}=${cout}`}
      controls={
        <>
          <Slider
            label="A"
            value={A}
            min={0}
            max={15}
            unit=""
            name="operand A"
            def="4-bit unsigned operand A."
            onChange={setA}
          />
          <Slider
            label="B"
            value={B}
            min={0}
            max={15}
            unit=""
            name="operand B"
            def="4-bit unsigned operand B."
            onChange={setB}
          />
          <Btn on={!sub} onClick={() => setSub(false)}>
            Add
          </Btn>
          <Btn on={sub} onClick={() => setSub(true)}>
            Subtract (A + B̄ + 1)
          </Btn>
          <Note>
            Each full adder waits for the carry of the previous one — the longest path (A=15, B=1) shows why
            ripple adders are slow and why carry-look-ahead exists. Subtraction = add the two's complement:
            invert B and set Cin = 1.
          </Note>
        </>
      }
    />
  )
}
