import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

const bin = (n: number, w = 8) => (n >>> 0).toString(2).padStart(w, '0').slice(-w)
export default function L01Numbers() {
  const [n, setN] = useState(77)
  const toggle = (i: number) => setN((v) => v ^ (1 << i))
  const s8 = n > 127 ? n - 256 : n
  const gray = n ^ (n >> 1)
  const bcd = String(n)
    .split('')
    .map((d) => bin(+d, 4))
    .join(' ')
  const draw = (g: CanvasRenderingContext2D, W: number) => {
    const bw = Math.min(64, (W - 80) / 8),
      x0 = (W - bw * 8) / 2,
      y = 70
    for (let i = 7; i >= 0; i--) {
      const on = (n >> i) & 1,
        x = x0 + (7 - i) * bw
      g.fillStyle = on ? '#1e5d3a' : '#1b2740'
      g.strokeStyle = on ? C.green : C.axis
      g.lineWidth = 2
      g.fillRect(x + 4, y, bw - 8, 56)
      g.strokeRect(x + 4, y, bw - 8, 56)
      text(g, String(on), x + bw / 2, y + 38, on ? C.green : C.axis, 26, 'center')
      text(g, `2^${i}`, x + bw / 2, y - 24, C.text, 12, 'center')
      text(g, String(1 << i), x + bw / 2, y - 8, C.axis, 12, 'center')
      if (on) text(g, `+${1 << i}`, x + bw / 2, y + 76, C.yellow, 12, 'center')
    }
    text(g, 'click a bit (or use the buttons) to toggle it', W / 2, 190, C.axis, 12, 'center')
    const rows: [string, string][] = [
      ['Unsigned decimal', String(n)],
      ['Binary', bin(n)],
      ['Octal', n.toString(8)],
      ['Hexadecimal', n.toString(16).toUpperCase().padStart(2, '0')],
      ["Signed (two's complement)", String(s8)],
      ['Gray code', bin(gray)],
      ['BCD', bcd],
      ["One's complement", bin(~n & 255)],
    ]
    rows.forEach(([k, v], i) => {
      text(g, k, W / 2 - 20, 225 + i * 26, C.axis, 13, 'right')
      text(g, v, W / 2 + 4, 225 + i * 26, C.text, 14.5)
    })
  }
  return (
    <Lab2D
      title="Number systems & codes"
      sub="8-bit register"
      draw={draw}
      readout={`${bin(n)}_2=${n}_{10}=\\text{0x}${n.toString(16).toUpperCase()}\\quad\\text{signed: }${s8}\\quad \\text{Gray: }g=b\\oplus(b\\gg1)=${bin(gray)}`}
      controls={
        <>
          <Slider
            label="N"
            value={n}
            min={0}
            max={255}
            unit=""
            name="value"
            def="The 8-bit unsigned value shown in every code."
            onChange={setN}
          />
          <div>
            {[7, 6, 5, 4, 3, 2, 1, 0].map((i) => (
              <Btn key={i} on={!!((n >> i) & 1)} onClick={() => toggle(i)}>
                b{i}
              </Btn>
            ))}
          </div>
          <Btn onClick={() => setN((v) => ~v & 255)}>Invert (NOT)</Btn>
          <Btn onClick={() => setN((v) => (v + 1) & 255)}>+1</Btn>
          <Btn onClick={() => setN((v) => (v << 1) & 255)}>Shift left</Btn>
          <Note>
            Two's complement: the MSB has weight −128. Try 127 → +1: it wraps to −128 (overflow). Gray code
            changes one bit at a time — used in encoders so a misread is off by at most one step.
          </Note>
        </>
      }
    />
  )
}
