import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L11Serial() {
  const [v, set] = useVals({ baud: 9600, d: 8, par: 1, st: 1, byte: 65 })
  const hx = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0')
  const db: number[] = []
  for (let i = 0; i < v.d; i++) db.push((v.byte >> i) & 1)
  const ones = db.reduce((a, b) => a + b, 0),
    pb = v.par === 1 ? ones % 2 : v.par === 2 ? (ones + 1) % 2 : -1,
    frame = [0, ...db, ...(pb >= 0 ? [pb] : []), ...new Array(v.st).fill(1)],
    nb = frame.length
  const tb = 1e6 / v.baud,
    tx: number[] = [],
    ty: number[] = []
  frame.forEach((b, i) => {
    tx.push(i * tb, (i + 1) * tb)
    ty.push(b, b)
  })
  tx.unshift(-tb, 0)
  ty.unshift(1, 1)
  tx.push(nb * tb + tb)
  ty.push(1)
  const cps = v.baud / nb,
    eff = (100 * v.d) / nb
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: tx.map((t) => t), y: ty, color: C.orange, label: 'TxD line (idle = 1)' }],
        opts: { xlabel: 'time [µs]', ylabel: 'logic level', xr: [-tb, nb * tb + tb], yr: [-0.2, 1.3] },
      },
    ])
  }
  return (
    <Lab2D
      title="Asynchronous serial frame (RS-232 style)"
      sub="start bit, LSB-first data, parity, stop bits: waveform and throughput"
      draw={draw}
      readout={`\\text{frame}=1+d+${pb >= 0 ? 1 : 0}+s=${nb}\\ \\text{bits}\\quad t_{bit}=${fmt(tb, 1)}\\ \\mu\\text{s}\\quad \\text{characters/s}=${fmt(cps, 0)}\\quad \\text{data efficiency}=${fmt(eff, 0)}\\%\\quad \\text{data}=\\text{${hx(v.byte)}H}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="baud"
            label={'baud'}
            name="bit rate"
            def="Bits sent each second, counting the start, parity and stop bits."
            min={1200}
            max={115200}
            step={1200}
            unit=" baud"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label={'d'}
            name="data bits"
            def="Number of data bits in each character. The least significant one is sent first."
            min={5}
            max={8}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="par"
            label={'P'}
            name="parity (0 none, 1 even, 2 odd)"
            def="Extra bit that makes the number of ones even or odd, so that the receiver can detect a single wrong bit."
            min={0}
            max={2}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="st"
            label={'s'}
            name="stop bits"
            def="Number of bits at level 1 that end each character and give the receiver time before the next one."
            min={1}
            max={2}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="byte"
            label={'data'}
            name="byte value"
            def="The character being sent, as a number. With fewer than 8 data bits, its upper bits are not sent."
            min={0}
            max={255}
            step={1}
            unit=""
          />
          <Note>
            {
              'Asynchronous serial transmission (the 8251 USART, or the 8085 SOD/SID pins in software) has no clock line: the line idles at 1, every character starts with a 0 start bit that lets the receiver align its clock, then the data bits go out least-significant bit first, then an optional parity bit (even parity makes the total number of ones even), then 1 or 2 stop bits at logic 1. The receiver samples in the middle of each bit (using a 16× or 64× clock), which tolerates a few percent of baud-rate mismatch. With 8 data bits, no parity and one stop bit, 10 bits are sent per byte, so 9600 baud carries 960 characters per second and only 80 % of the line time is data. Try 41H (ASCII A): 0 1000 0010 then parity and stop.'
            }
          </Note>
        </>
      }
    />
  )
}
