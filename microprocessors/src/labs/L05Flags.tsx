import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { useVals } from '@shared/vals'

export default function L05Flags() {
  const [v, set] = useVals({ a: 200, b: 100, op: 0 })
  const hx = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0')
  const sub = v.op === 1,
    res = (sub ? v.a - v.b : v.a + v.b) & 255,
    cy = sub ? (v.a < v.b ? 1 : 0) : v.a + v.b > 255 ? 1 : 0,
    ac = sub ? ((v.a & 15) >= (v.b & 15) ? 1 : 0) : (v.a & 15) + (v.b & 15) > 15 ? 1 : 0
  let ones = 0
  for (let i = 0; i < 8; i++) ones += (res >> i) & 1
  const s = res >> 7,
    z = res === 0 ? 1 : 0,
    p = ones % 2 === 0 ? 1 : 0
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cs = Math.min(46, (W - 150) / 8)
    const bits = (n: number, x0: number, y0: number, lab: string, cs: number, col: string) => {
      text(g, lab, x0 - 10, y0 + cs * 0.65, C.text, 13, 'right')
      for (let i = 7; i >= 0; i--) {
        const x = x0 + (7 - i) * cs,
          on = (n >> i) & 1
        g.fillStyle = on ? col : '#1a2438'
        g.fillRect(x, y0, cs - 4, cs - 4)
        g.strokeStyle = C.axis
        g.strokeRect(x, y0, cs - 4, cs - 4)
        text(g, String(on), x + (cs - 4) / 2, y0 + cs * 0.62, on ? '#0b1020' : C.text, 15, 'center')
      }
    }
    bits(v.a, 110, 30, 'A', cs, C.blue)
    bits(v.b, 110, 30 + cs + 16, sub ? 'B (subtracted)' : 'B', cs, C.green)
    bits(res, 110, 30 + 2 * (cs + 16), 'result', cs, C.orange)
    const fl = [
      ['S', s],
      ['Z', z],
      ['AC', ac],
      ['P', p],
      ['CY', cy],
    ] as [string, number][]
    fl.forEach(([n, b], i) => {
      const x = 110 + i * (cs * 1.5),
        y = 30 + 3 * (cs + 16) + 20
      g.fillStyle = b ? C.red : '#1a2438'
      g.fillRect(x, y, cs * 1.3, cs)
      g.strokeStyle = C.axis
      g.strokeRect(x, y, cs * 1.3, cs)
      text(g, n + ' = ' + b, x + cs * 0.65, y + cs * 0.62, b ? '#0b1020' : C.text, 14, 'center')
    })
  }
  return (
    <Lab2D
      title="8-bit ADD/SUB and the 8085 flags"
      sub="result, carry, auxiliary carry, sign, zero and parity set by the ALU"
      draw={draw}
      readout={`A=\\text{${hx(v.a)}H},\\ B=\\text{${hx(v.b)}H}\\ \\Rightarrow\\ \\text{result}=\\text{${hx(res)}H}\\quad S=${s},\\ Z=${z},\\ AC=${ac},\\ P=${p},\\ CY=${cy}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label={'A'}
            name="accumulator"
            def="Value in register A before the operation, from 0 to 255. The result replaces it."
            min={0}
            max={255}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label={'B'}
            name="second operand"
            def="Value that is added to the accumulator or subtracted from it, from 0 to 255."
            min={0}
            max={255}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="op"
            label={'op'}
            name="0 = ADD, 1 = SUB"
            def="Operation done by the ALU. In a subtraction, CY shows the borrow."
            min={0}
            max={1}
            step={1}
            unit=""
          />
          <Note>
            {
              'The 8085 ALU updates five flags after most arithmetic and logic operations. S copies bit 7 of the result (negative in two’s complement), Z = 1 for a zero result, P = 1 for even parity, CY is the carry out of bit 7 (for subtraction it is the borrow, set when A < B) and AC is the carry out of bit 3, used by DAA for BCD adjustment. In this 8085, subtraction is done as A + (complement of B) + 1, so AC is set when there is no borrow from bit 4. Try 200 + 100 (carry, result 2CH), 100 − 100 (zero), and 5 − 10 (borrow, result FBH).'
            }
          </Note>
        </>
      }
    />
  )
}
