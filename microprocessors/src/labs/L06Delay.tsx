import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L06Delay() {
  const [v, set] = useVals({ f: 3, N: 100, M: 1 })
  const T = v.M * (14 * v.N + 18) + 4,
    tus = T / v.f,
    ns = lin(1, 255, 120),
    tot = (n: number) => (v.M * (14 * n + 18) + 4) / v.f / 1000,
    one = (14 * 255 + 22) / v.f / 1000
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: ns, y: ns.map(tot), color: C.orange, label: 'delay [ms] for this M' }],
        opts: { xlabel: 'inner count N', ylabel: 'delay [ms]', xr: [1, 255] },
        mark: [v.N, tus / 1000],
      },
    ])
  }
  return (
    <Lab2D
      title="T-states and software delay loops"
      sub="delay = T-states × clock period; nested DCR/JNZ loops"
      draw={draw}
      readout={`T=M(14N+18)+4=${T}\\ \\text{T-states}\\quad t_{clk}=1/f=${fmt(1 / v.f, 3)}\\ \\mu\\text{s}\\quad \\text{delay}=${fmt(tus, 1)}\\ \\mu\\text{s}=${fmt(tus / 1000, 3)}\\ \\text{ms}\\quad \\text{(single loop maximum }N=255:\\ ${fmt(one, 3)}\\ \\text{ms)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="f"
            label={'f'}
            name="CPU clock"
            def="Frequency of the processor clock. One T-state lasts one clock period."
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
            name="inner count"
            def="Number of times the inner loop (DCR, JNZ) runs. Each pass takes 14 T-states."
            min={1}
            max={255}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="M"
            label={'M'}
            name="outer count"
            def="Number of times the whole inner loop is repeated."
            min={1}
            max={255}
            step={1}
            unit=""
          />
          <Note>
            {
              'Each 8085 instruction takes a fixed number of T-states (clock periods): MVI r,data 7, DCR r 4, JNZ 10 when taken and 7 when not, NOP 4, MOV r,r 4, LDA 13, CALL 18, RET 10. A delay loop MVI C,N; L: DCR C; JNZ L takes 7 + 14(N−1) + 11 = 14N + 4 T-states. Nesting it inside an outer loop of count M (MVI B,M … DCR B; JNZ) multiplies the time: T = M(14N + 18) + 4. With the 8085 operating from a 6 MHz crystal the internal clock is 3 MHz, so one T-state is 0.333 µs. Choose M and N to approximate the delay you need; the 16-bit counter trick (DCX B with ORA) gives longer ones.'
            }
          </Note>
        </>
      }
    />
  )
}
