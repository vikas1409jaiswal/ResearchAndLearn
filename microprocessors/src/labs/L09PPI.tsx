import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { useVals } from '@shared/vals'

export default function L09PPI() {
  const [v, set] = useVals({ ma: 0, pa: 0, pcu: 1, mb: 0, pb: 1, pcl: 0 })
  const hx = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0')
  const cw = 0x80 | (v.ma << 5) | (v.pa << 4) | (v.pcu << 3) | (v.mb << 2) | (v.pb << 1) | v.pcl,
    lab = ['1', 'A mode', 'A mode', 'PA', 'PC upper', 'B mode', 'PB', 'PC lower']
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cs = Math.min(60, (W - 60) / 8),
      x0 = 30,
      y0 = 70
    text(g, 'control word (written to the control port address)', x0, 36, C.text, 13)
    for (let i = 7; i >= 0; i--) {
      const x = x0 + (7 - i) * cs,
        on = (cw >> i) & 1
      g.fillStyle = on ? C.orange : '#1a2438'
      g.fillRect(x, y0, cs - 6, cs - 6)
      g.strokeStyle = C.axis
      g.strokeRect(x, y0, cs - 6, cs - 6)
      text(g, String(on), x + (cs - 6) / 2, y0 + cs * 0.6, on ? '#0b1020' : C.text, 22, 'center')
      text(g, 'D' + i, x + (cs - 6) / 2, y0 - 8, C.axis, 12, 'center')
      text(g, lab[7 - i], x + (cs - 6) / 2, y0 + cs + 14, C.text, 12, 'center')
    }
    text(
      g,
      'Port A: ' +
        (v.pa ? 'input' : 'output') +
        ' (mode ' +
        v.ma +
        ')   Port B: ' +
        (v.pb ? 'input' : 'output') +
        ' (mode ' +
        v.mb +
        ')   PC upper: ' +
        (v.pcu ? 'input' : 'output') +
        '   PC lower: ' +
        (v.pcl ? 'input' : 'output'),
      x0,
      y0 + cs + 50,
      C.green,
      14,
    )
    text(
      g,
      'BSR mode: D7 = 0; D3–D1 = bit number, D0 = 1 sets / 0 resets that port C bit (e.g. 0DH sets PC6).',
      x0,
      y0 + cs + 80,
      C.axis,
      12,
    )
  }
  return (
    <Lab2D
      title="8255 PPI control word builder"
      sub="I/O mode control word for ports A, B and C"
      draw={draw}
      readout={`\\text{control word}=\\text{${hx(cw)}H}=\\text{${cw.toString(2).padStart(8, '0')}}_2\\quad D_7=1\\ (\\text{I/O mode})\\quad \\text{BSR: }D_7=0`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="ma"
            label={'mode_A'}
            name="group A mode (0, 1, 2)"
            def="How port A and upper port C work: 0 is simple I/O, 1 is I/O with handshake, 2 is a two-way bus on port A."
            min={0}
            max={2}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="pa"
            label={'PA'}
            name="port A: 0 = output, 1 = input"
            def="Direction of the eight lines of port A. It is bit D4 of the control word."
            min={0}
            max={1}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="pcu"
            label={'PC_U'}
            name="upper C: 0 = output, 1 = input"
            def="Direction of lines PC7 to PC4. It is bit D3 of the control word."
            min={0}
            max={1}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="mb"
            label={'mode_B'}
            name="group B mode (0, 1)"
            def="How port B and lower port C work: 0 is simple I/O, 1 is I/O with handshake."
            min={0}
            max={1}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="pb"
            label={'PB'}
            name="port B: 0 = output, 1 = input"
            def="Direction of the eight lines of port B. It is bit D1 of the control word."
            min={0}
            max={1}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="pcl"
            label={'PC_L'}
            name="lower C: 0 = output, 1 = input"
            def="Direction of lines PC3 to PC0. It is bit D0 of the control word."
            min={0}
            max={1}
            step={1}
            unit=""
          />
          <Note>
            {
              'The 8255A has three 8-bit ports and is programmed by writing one control word to its control register. With D7 = 1 the word selects the I/O mode: D6 D5 = group A mode (00 = mode 0 simple I/O, 01 = mode 1 strobed, 1x = mode 2 bidirectional on port A), D4 = port A direction (1 = input), D3 = upper port C direction, D2 = group B mode, D1 = port B direction, D0 = lower port C direction. Mode 0 with A as output, B as input, upper C input and lower C output gives 8AH. With D7 = 0 the word is a bit set/reset command for a single bit of port C: bits D3–D1 select the bit and D0 sets or clears it. Common words: 80H (all outputs), 9BH (all inputs), 90H (A in, others out).'
            }
          </Note>
        </>
      }
    />
  )
}
