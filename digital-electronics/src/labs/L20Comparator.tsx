import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { useVals } from '@shared/vals'

const bit = (x: number, i: number) => (x >> i) & 1
export default function L20Comparator() {
  const [v, set] = useVals({ mode: 'cmp', A: 9, B: 6, D: 0b00101100 })
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const box = (x: number, y: number, b: number, col: string, label: string) => {
      g.strokeStyle = col
      g.lineWidth = 2
      g.strokeRect(x, y, 40, 40)
      text(g, `${b}`, x + 15, y + 27, b ? C.green : C.text, 20)
      text(g, label, x + 10, y - 6, C.axis, 11)
    }
    if (v.mode === 'cmp') {
      for (let i = 3; i >= 0; i--) {
        const x = 30 + (3 - i) * 60
        box(x, 40, bit(v.A, i), C.blue, `A${i}`)
        box(x, 100, bit(v.B, i), C.orange, `B${i}`)
        const xn = bit(v.A, i) === bit(v.B, i) ? 1 : 0
        text(g, `x${i}=${xn}`, x, 175, xn ? C.green : C.red, 13)
      }
      text(g, 'x_i = A_i ⊙ B_i (XNOR)', 30, 200, C.text, 12)
      const gt = v.A > v.B,
        eq = v.A === v.B
      text(
        g,
        `A > B = A₃B₃' + x₃A₂B₂' + x₃x₂A₁B₁' + x₃x₂x₁A₀B₀'  → ${gt ? 1 : 0}`,
        30,
        240,
        gt ? C.green : C.text,
        13,
      )
      text(g, `A = B = x₃x₂x₁x₀ → ${eq ? 1 : 0}`, 30, 266, eq ? C.green : C.text, 13)
      text(g, `A < B → ${!gt && !eq ? 1 : 0}`, 30, 292, !gt && !eq ? C.green : C.text, 13)
    } else {
      let hi = -1
      for (let i = 7; i >= 0; i--)
        if (bit(v.D, i)) {
          hi = i
          break
        }
      for (let i = 7; i >= 0; i--) {
        const x = 20 + (7 - i) * 50
        box(x, 50, bit(v.D, i), i === hi ? C.green : C.blue, `D${i}`)
      }
      text(
        g,
        hi >= 0 ? `highest-priority active input: D${hi}` : 'no active input (V = 0)',
        20,
        130,
        hi >= 0 ? C.green : C.red,
        14,
      )
      text(
        g,
        `valid V = ${hi >= 0 ? 1 : 0}   output Y₂Y₁Y₀ = ${hi >= 0 ? hi.toString(2).padStart(3, '0') : 'xxx'}`,
        20,
        160,
        C.yellow,
        15,
      )
      text(g, 'lower-priority inputs are ignored (don’t-cares): D7 beats everything', 20, 200, C.axis, 12)
    }
  }
  return (
    <Lab2D
      title={v.mode === 'cmp' ? '4-bit magnitude comparator' : '8-to-3 priority encoder'}
      sub={v.mode === 'cmp' ? 'compare MSB first' : 'highest-numbered active input wins'}
      draw={draw}
      readout={
        v.mode === 'cmp'
          ? `A=${v.A},\\ B=${v.B}\\quad (A>B,\\ A=B,\\ A<B)=(${+(v.A > v.B)},${+(v.A === v.B)},${+(v.A < v.B)})`
          : `D=${v.D.toString(2).padStart(8, '0')}_2\\quad Y=${v.D ? (31 - Math.clz32(v.D)).toString(2).padStart(3, '0') : '\\text{--}'}`
      }
      controls={
        <>
          <Choice
            label="Circuit"
            value={v.mode}
            options={[
              ['cmp', 'comparator'],
              ['enc', 'priority encoder'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          {v.mode === 'cmp' ? (
            <>
              <Slider
                label="A"
                name="word A"
                def="First 4-bit unsigned number."
                value={v.A}
                min={0}
                max={15}
                unit=""
                onChange={(x) => set('A', x)}
              />
              <Slider
                label="B"
                name="word B"
                def="Second 4-bit unsigned number."
                value={v.B}
                min={0}
                max={15}
                unit=""
                onChange={(x) => set('B', x)}
              />
            </>
          ) : (
            <Slider
              label="D"
              name="input pattern"
              def="8-bit input pattern D7…D0 shown as a decimal number; each bit is one request line."
              value={v.D}
              min={0}
              max={255}
              unit=""
              onChange={(x) => set('D', x)}
            />
          )}
          <Note>
            A comparator checks the most significant bits first: A &gt; B at bit i only if all higher bits are
            equal (x = XNOR) and A_i = 1, B_i = 0. A priority encoder outputs the binary index of the highest
            active input, with a valid flag; it is used for interrupt controllers and for normalising
            floating-point numbers.
          </Note>
        </>
      }
    />
  )
}
