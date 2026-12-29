import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L12DMA() {
  const [v, set] = useVals({ f: 3, N: 512, tp: 37, ti: 110, td: 4 })
  const tm = (per: number, n: number) => (per * n) / v.f / 1000,
    ns = lin(16, 2048, 100),
    kb = (per: number) => (v.f * 1000) / per
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ns, y: ns.map((n) => tm(v.tp, n)), color: C.orange, label: 'polled I/O' },
          { x: ns, y: ns.map((n) => tm(v.ti, n)), color: C.red, label: 'interrupt per byte' },
          { x: ns, y: ns.map((n) => tm(v.td, n)), color: C.green, label: 'DMA' },
        ],
        opts: { xlabel: 'block size N [bytes]', ylabel: 'transfer time [ms]', xr: [16, 2048] },
        mark: [v.N, tm(v.tp, v.N)],
      },
    ])
  }
  return (
    <Lab2D
      title="Block transfer: programmed I/O, interrupt-driven and DMA"
      sub="time to move a block of data three ways"
      draw={draw}
      readout={`t=\\dfrac{N\\,T_{byte}}{f}:\\ \\text{polled}=${fmt(tm(v.tp, v.N), 2)}\\ \\text{ms}\\ (${fmt(kb(v.tp), 0)}\\ \\text{kB/s})\\quad \\text{interrupt}=${fmt(tm(v.ti, v.N), 2)}\\ \\text{ms}\\ (${fmt(kb(v.ti), 0)})\\quad \\text{DMA}=${fmt(tm(v.td, v.N), 3)}\\ \\text{ms}\\ (${fmt(kb(v.td), 0)}\\ \\text{kB/s})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="f"
            label={'f'}
            name="CPU clock"
            def="Frequency of the processor clock, on which all three transfer times depend."
            min={1}
            max={6}
            step={0.5}
            unit=" MHz"
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="block size"
            def="Number of bytes to move. The transfer time is proportional to it."
            min={16}
            max={2048}
            step={16}
            unit=" bytes"
          />
          <Sl
            v={v}
            set={set}
            k="tp"
            label={'T_{prog}'}
            name="T-states per byte, polled loop"
            def="Clock periods the program needs for each byte when it waits for the device in a loop."
            min={20}
            max={80}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="ti"
            label={'T_{int}'}
            name="T-states per byte, interrupt driven"
            def="Clock periods for each byte when the device interrupts the CPU, including saving and restoring registers."
            min={50}
            max={200}
            step={5}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="td"
            label={'T_{dma}'}
            name="clock periods per byte, DMA"
            def="Clock periods for each byte when the DMA controller moves it directly between device and memory."
            min={2}
            max={8}
            step={1}
            unit=""
          />
          <Note>
            {
              'Programmed I/O moves a byte with a loop such as IN, MOV M,A, INX H, DCR C, JNZ (about 37 T-states), during which the CPU does nothing else. Interrupt-driven I/O frees the CPU between bytes but each interrupt costs the 12-T restart, register saves (PUSH/POP) and EI/RET, so it is slower per byte (here an assumed 110 T). DMA (the 8237 controller) takes the buses with HOLD/HLDA and transfers bytes directly between the peripheral and memory in a few clocks each: no instruction fetch is involved. The figures are model values (the DMA clock is taken equal to the CPU clock); the comparison shows why disks and fast converters use DMA. In cycle-stealing mode the CPU still runs between transfers; in burst mode it waits.'
            }
          </Note>
        </>
      }
    />
  )
}
