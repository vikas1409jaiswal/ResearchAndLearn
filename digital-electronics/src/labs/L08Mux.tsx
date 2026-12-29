import { useState } from 'react'
import { Btn, Note } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

const PRE: [string, number[]][] = [
  ['Majority', [0, 0, 0, 1, 0, 1, 1, 1]],
  ['Odd parity', [0, 1, 1, 0, 1, 0, 0, 1]],
  ['Full-adder carry', [0, 0, 0, 1, 0, 1, 1, 1]],
  ['Full-adder sum', [0, 1, 1, 0, 1, 0, 0, 1]],
  ['A·B′ + C', [0, 1, 0, 1, 1, 1, 0, 1]],
]
export default function L08Mux() {
  const [f, setF] = useState<number[]>([0, 0, 0, 1, 0, 1, 1, 1])
  const [A, setA] = useState(0),
    [B, setB] = useState(1),
    [Cc, setCc] = useState(1)
  const idx = A * 4 + B * 2 + Cc,
    Y = f[idx]
  const resid = [0, 1, 2, 3].map((ab) => {
    const a = f[ab * 2],
      b = f[ab * 2 + 1]
    return a === b ? String(a) : b ? 'C' : "C'"
  })
  const val4 = resid.map((r) => (r === 'C' ? Cc : r === "C'" ? 1 - Cc : +r))
  const draw = (g: CanvasRenderingContext2D, _W: number, H: number) => {
    const col = (v: number) => (v ? C.green : '#64748b')
    // 8:1 mux
    const mx = 66,
      my = 28,
      mw = 110,
      mh = 8 * 30 + 20
    g.fillStyle = '#1b2740'
    g.strokeStyle = C.blue
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(mx, my)
    g.lineTo(mx + mw, my + 24)
    g.lineTo(mx + mw, my + mh - 24)
    g.lineTo(mx, my + mh)
    g.closePath()
    g.fill()
    g.stroke()
    text(g, '8 : 1  MUX', mx + 20, my + mh / 2 + 4, C.text, 13)
    for (let i = 0; i < 8; i++) {
      const y = my + 20 + i * 30
      g.strokeStyle = i === idx ? C.yellow : col(f[i])
      g.lineWidth = i === idx ? 3 : 2
      g.beginPath()
      g.moveTo(mx - 28, y)
      g.lineTo(mx, y)
      g.stroke()
      text(g, `I${i}=${f[i]}`, mx - 32, y + 4, col(f[i]), 12, 'right')
    }
    g.strokeStyle = col(Y)
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(mx + mw, my + mh / 2)
    g.lineTo(mx + mw + 40, my + mh / 2)
    g.stroke()
    text(g, `Y=${Y}`, mx + mw + 46, my + mh / 2 + 5, col(Y), 16)
    text(g, `selects  A B C = ${A}${B}${Cc}  → I${idx}`, mx, my + mh + 20, C.yellow, 13)
    text(g, 'data inputs = the truth table column', mx, my + mh + 38, C.axis, 11)
    // 4:1 mux (Shannon)
    const nx = mx + 270,
      ny = 40,
      nw = 100,
      nh = 4 * 44 + 20
    g.fillStyle = '#1b2740'
    g.strokeStyle = C.orange
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(nx, ny)
    g.lineTo(nx + nw, ny + 24)
    g.lineTo(nx + nw, ny + nh - 24)
    g.lineTo(nx, ny + nh)
    g.closePath()
    g.fill()
    g.stroke()
    text(g, '4 : 1  MUX', nx + 14, ny + nh / 2 + 4, C.text, 13)
    resid.forEach((r, i) => {
      const y = ny + 30 + i * 44,
        v = val4[i]
      g.strokeStyle = i === A * 2 + B ? C.yellow : col(v)
      g.lineWidth = i === A * 2 + B ? 3 : 2
      g.beginPath()
      g.moveTo(nx - 36, y)
      g.lineTo(nx, y)
      g.stroke()
      text(g, `${r}`, nx - 42, y + 4, col(v), 14, 'right')
      text(g, `I${i}`, nx + 6, y + 4, C.axis, 10)
    })
    g.strokeStyle = col(Y)
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(nx + nw, ny + nh / 2)
    g.lineTo(nx + nw + 40, ny + nh / 2)
    g.stroke()
    text(g, `Y=${Y}`, nx + nw + 46, ny + nh / 2 + 5, col(Y), 16)
    text(g, 'selects A, B — data are 0, 1, C or C′', nx - 30, ny + nh + 20, C.orange, 12)
    text(g, 'Shannon: f = Σ m(A,B)·f(a,b,C)', nx - 30, ny + nh + 38, C.axis, 11)
    // decoder + OR
    const mins = f.map((v, i) => (v ? `m${i}` : '')).filter(Boolean)
    text(g, `3-to-8 decoder + OR:  f = ${mins.length ? mins.join(' + ') : '0'}`, 20, H - 16, C.cyan, 13)
  }
  return (
    <Lab2D
      title="Multiplexer as a universal logic block"
      sub="8:1 MUX ≡ truth table; a 4:1 MUX needs only 0, 1, C, C′ on its data inputs"
      draw={draw}
      readout={`Y=\\sum_{i=0}^{7} m_i(A,B,C)\\,I_i\\qquad \\text{4:1 form: } f=\\bar A\\bar B\\,f_{00}+\\bar AB\\,f_{01}+A\\bar B\\,f_{10}+AB\\,f_{11}`}
      controls={
        <>
          {PRE.map(([n, v]) => (
            <Btn key={n} on={v.every((x, i) => x === f[i])} onClick={() => setF(v)}>
              {n}
            </Btn>
          ))}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {f.map((v, i) => (
              <Btn key={i} on={!!v} onClick={() => setF(f.map((x, j) => (j === i ? 1 - x : x)))}>
                m{i}
              </Btn>
            ))}
          </div>
          <Btn on={!!A} onClick={() => setA(1 - A)}>
            A = {A}
          </Btn>
          <Btn on={!!B} onClick={() => setB(1 - B)}>
            B = {B}
          </Btn>
          <Btn on={!!Cc} onClick={() => setCc(1 - Cc)}>
            C = {Cc}
          </Btn>
          <Note>
            Wire the truth-table column onto the data inputs of a 2ⁿ:1 mux and the select lines become the
            variables — any n-variable function with no gate minimisation. Shannon expansion shrinks it: use
            n−1 variables as selects and feed the last variable (or its complement, 0 or 1) to each data
            input. A decoder gives all minterms; OR-ing the wanted ones is the same idea, and is exactly what
            a ROM does.
          </Note>
        </>
      }
    />
  )
}
