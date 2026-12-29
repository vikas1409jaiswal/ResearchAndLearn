import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L08Interrupt() {
  const [v, set] = useVals({ sel: 1, n: 3, f: 3 })
  const hx = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0')
  const names = ['TRAP', 'RST 7.5', 'RST 6.5', 'RST 5.5', 'INTR'],
    vec = [0x24, 0x3c, 0x34, 0x2c, 8 * v.n],
    trig = ['rising edge & high level', 'rising edge (latched)', 'high level', 'high level', 'high level'],
    mask = ['non-maskable', 'SIM/EI', 'SIM/EI', 'SIM/EI', 'EI'],
    lat = (18 + 12) / v.f
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const rh = Math.min(44, (H - 70) / 5),
      x0 = 18
    text(g, 'priority', x0, 26, C.axis, 12)
    text(g, 'interrupt', x0 + 80, 26, C.axis, 12)
    text(g, 'vector', x0 + 190, 26, C.axis, 12)
    text(g, 'trigger', x0 + 290, 26, C.axis, 12)
    text(g, 'maskable by', x0 + 490, 26, C.axis, 12)
    names.forEach((nm, i) => {
      const y = 36 + i * rh,
        on = i === v.sel
      g.fillStyle = on ? C.orange : '#1a2438'
      g.globalAlpha = on ? 0.9 : 1
      g.fillRect(x0, y, W - 2 * x0, rh - 6)
      g.globalAlpha = 1
      const col = on ? '#0b1020' : C.text
      text(g, String(i + 1), x0 + 24, y + rh * 0.6, col, 15)
      text(g, nm, x0 + 80, y + rh * 0.6, col, 15)
      text(g, hx(vec[i], 4) + 'H', x0 + 190, y + rh * 0.6, col, 15)
      text(g, trig[i], x0 + 290, y + rh * 0.6, col, 13)
      text(g, mask[i], x0 + 490, y + rh * 0.6, col, 13)
    })
    text(
      g,
      'INTR is fed an RST n opcode by external hardware (INTA); its vector is 8 × n.',
      x0,
      36 + 5 * rh + 14,
      C.text,
      12,
    )
  }
  return (
    <Lab2D
      title="The 8085 interrupts: vectors and latency"
      sub="TRAP, RST 7.5/6.5/5.5 and INTR with a software RST n"
      draw={draw}
      readout={`\\text{${names[v.sel]}}\\to\\text{${hx(vec[v.sel], 4)}H}\\quad \\text{RST }n\\text{ vector}=8n\\quad \\text{worst-case latency}\\approx(18+12)\\,T=${fmt(lat, 1)}\\ \\mu\\text{s at }${v.f}\\ \\text{MHz}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="sel"
            label={'int'}
            name="interrupt (0 TRAP, 1 RST7.5, 2 RST6.5, 3 RST5.5, 4 INTR)"
            def="Which interrupt input is active. TRAP has the highest priority and INTR the lowest."
            min={0}
            max={4}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label={'n'}
            name="RST n for INTR"
            def="Number in the RST instruction that the device supplies for INTR. The program jumps to address 8n."
            min={0}
            max={7}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="f"
            label={'f'}
            name="CPU clock"
            def="Frequency of the processor clock. A faster clock shortens the response to an interrupt."
            min={1}
            max={6}
            step={0.5}
            unit=" MHz"
          />
          <Note>
            {
              'The 8085 has five hardware interrupt inputs in a fixed priority order: TRAP (highest, non-maskable, vector 0024H), RST 7.5 (003CH, rising-edge triggered and latched), RST 6.5 (0034H), RST 5.5 (002CH) and INTR (lowest, supplies an RST or CALL opcode through INTA). The three RST x.5 inputs are masked with the SIM instruction; all except TRAP are disabled by DI and reset. The vector for a software or INTR RST n is 8n (RST 3 is 0018H). When accepted the CPU finishes the current instruction (up to 18 T for CALL), executes the 12-T restart sequence, pushes PC and jumps to the vector. The service routine ends with EI and RET.'
            }
          </Note>
        </>
      }
    />
  )
}
