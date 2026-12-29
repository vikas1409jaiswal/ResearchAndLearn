import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { useVals } from '@shared/vals'

export default function L13BCD() {
  const [v, set] = useVals({ a: 47, b: 38 })
  const hx = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0')
  const bcd = (x: number) => (Math.floor(x / 10) << 4) | (x % 10),
    A = bcd(v.a),
    B = bcd(v.b),
    sum = A + B,
    raw0 = sum & 255,
    cy0 = sum > 255 ? 1 : 0,
    ac0 = (A & 15) + (B & 15) > 15 ? 1 : 0
  let r = raw0,
    add = 0,
    cy = cy0
  if ((r & 15) > 9 || ac0) {
    r += 6
    add |= 6
  }
  if (((r >> 4) & 15) > 9 || cy0) {
    r += 0x60
    add |= 0x60
  }
  if (r > 255) cy = 1
  r &= 255
  const dec = (cy ? 100 : 0) + (r >> 4) * 10 + (r & 15),
    expect = v.a + v.b
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const x0 = 30,
      dy = 34
    const rows: [string, string, string][] = [
      ['first BCD number', hx(A) + 'H', C.blue],
      ['second BCD number', hx(B) + 'H', C.green],
      ['ADD (binary sum)', hx(raw0) + 'H   CY = ' + cy0 + '   AC = ' + ac0, C.orange],
      ['DAA adds', hx(add) + 'H', C.purple],
      ['result after DAA', (cy ? '1 ' : '') + hx(r) + 'H   CY = ' + cy, C.red],
      ['decimal reading', String(dec) + (dec === expect ? '  ✓' : '  ✗'), C.text],
    ]
    rows.forEach(([a1, b1, col], i) => {
      text(g, a1, x0, 40 + i * dy, C.axis, 14)
      text(g, b1, x0 + 230, 40 + i * dy, col, 17)
    })
  }
  return (
    <Lab2D
      title="BCD addition and the DAA instruction"
      sub="decimal adjust: add 06H and/or 60H after a binary ADD of two BCD bytes"
      draw={draw}
      readout={`${v.a}+${v.b}:\\ \\ \\text{ADD}\\to\\text{${hx(raw0)}H}\\ (AC=${ac0},CY=${cy0})\\ \\xrightarrow{DAA\\ +\\ ${hx(add)}H}\\ \\text{${cy ? '1' : ''}${hx(r)}H}\\ =\\ ${dec}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label={'a'}
            name="first number (decimal digits)"
            def="Two-digit decimal number held in the accumulator as packed BCD, one digit in each half of the byte."
            min={0}
            max={99}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label={'b'}
            name="second number"
            def="Two-digit decimal number that is added, also stored as packed BCD."
            min={0}
            max={99}
            step={1}
            unit=""
          />
          <Note>
            {
              'Binary addition of two packed-BCD bytes gives a wrong answer whenever a digit exceeds 9 (it lands in the unused codes A–F) or a decimal carry is lost. DAA corrects the accumulator after ADD: if the low nibble is greater than 9 or AC = 1 it adds 06H; then if the high nibble is greater than 9 or CY = 1 it adds 60H, and CY becomes the decimal carry. Example 47 + 38: binary 47H + 38H = 7FH, low nibble F → add 06H → 85H, the correct decimal sum. 99 + 99 gives 98 with a carry (198). DAA only works directly after addition; for subtraction use the 10’s complement method.'
            }
          </Note>
        </>
      }
    />
  )
}
