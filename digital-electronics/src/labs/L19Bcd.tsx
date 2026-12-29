import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { useVals } from '@shared/vals'

const SEG: Record<number, string> = {
  0: 'abcdef',
  1: 'bc',
  2: 'abdeg',
  3: 'abcdg',
  4: 'bcfg',
  5: 'acdfg',
  6: 'acdefg',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
}
const bin = (x: number, n: number) => x.toString(2).padStart(n, '0')
function digit(g: CanvasRenderingContext2D, x: number, y: number, d: number, s = 1) {
  const on = SEG[d] ?? '',
    L = 38 * s,
    T = 7 * s
  const seg: Record<string, [number, number, number, number]> = {
    a: [0, 0, L, T],
    b: [L, T, T, L],
    c: [L, L + 2 * T, T, L],
    d: [0, 2 * L + 2 * T, L, T],
    e: [-T, L + 2 * T, T, L],
    f: [-T, T, T, L],
    g: [0, L + T, L, T],
  }
  for (const k of 'abcdefg') {
    const [dx, dy, w, h] = seg[k]
    g.fillStyle = on.includes(k) ? '#ff5560' : '#2a2030'
    g.fillRect(x + dx, y + dy, w, h)
  }
}
export default function L19Bcd() {
  const [v, set] = useVals({ A: 7, B: 5, cin: 0 })
  const z = v.A + v.B + v.cin,
    K = z > 9 ? 1 : 0,
    corr = K ? z + 6 : z,
    carry = corr > 15 ? 1 : K,
    ones = corr & 15
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    text(g, `A = ${bin(v.A, 4)}`, 20, 30, C.blue, 14)
    text(g, `B = ${bin(v.B, 4)}`, 20, 54, C.blue, 14)
    text(g, `C_in = ${v.cin}`, 20, 78, C.blue, 14)
    text(g, `first 4-bit binary adder: Z = ${bin(z & 31, 5)}  (${z})`, 20, 112, C.text, 14)
    text(
      g,
      `K = C₄ + Z₃Z₂ + Z₃Z₁ = ${K}  → ${K ? 'Z > 9: add 0110 (+6)' : 'Z ≤ 9: no correction'}`,
      20,
      138,
      K ? C.orange : C.green,
      14,
    )
    text(
      g,
      `second adder: ${bin(z & 31, 5)} + ${K ? '00110' : '00000'} = ${bin(corr & 31, 5)}`,
      20,
      164,
      C.text,
      14,
    )
    text(g, `BCD result: carry ${carry}, digit ${bin(ones, 4)} = ${ones}`, 20, 190, C.yellow, 14)
    const x0 = W * 0.62
    digit(g, x0, 40, carry, 1)
    digit(g, x0 + 90, 40, ones <= 9 ? ones : 0, 1)
    text(g, 'tens', x0, 36, C.text, 11)
    text(g, 'units', x0 + 90, 36, C.text, 11)
    text(g, `segments on (units): ${SEG[ones] ?? '—'}`, x0 - 30, 190, C.text, 12)
    text(g, 'BCD adder = binary adder + correction (+6) + 7-segment decoder', 20, H - 18, C.axis, 12)
  }
  return (
    <Lab2D
      title="BCD adder and seven-segment decoder"
      sub="Z > 9 ⇒ add 6 and generate carry"
      draw={draw}
      readout={`${v.A}+${v.B}+${v.cin}=${z}\\Rightarrow\\ \\text{BCD}=${carry}\\,${bin(ones, 4)}\\qquad K=C_4+Z_3Z_2+Z_3Z_1`}
      controls={
        <>
          <Slider
            label="A"
            name="BCD digit A"
            def="First decimal digit, 0–9, as four bits."
            value={v.A}
            min={0}
            max={9}
            unit=""
            onChange={(x) => set('A', x)}
          />
          <Slider
            label="B"
            name="BCD digit B"
            def="Second decimal digit."
            value={v.B}
            min={0}
            max={9}
            unit=""
            onChange={(x) => set('B', x)}
          />
          <Slider
            label="C_{in}"
            name="carry in"
            def="Carry from the previous decimal digit."
            value={v.cin}
            min={0}
            max={1}
            unit=""
            onChange={(x) => set('cin', x)}
          />
          <Note>
            A 4-bit binary adder gives sums 0–19 but a BCD digit only has codes 0–9, so any sum above 9 (the
            six unused codes 1010–1111, or a carry out) must be corrected by adding 0110. The corrected digit
            drives a seven-segment decoder (a–g lines): a BCD-to-7-segment truth table with don't-cares for
            inputs 10–15.
          </Note>
        </>
      }
    />
  )
}
