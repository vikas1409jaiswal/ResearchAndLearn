import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10ADC() {
  const [v, set] = useVals({ n: 8, vref: 5, pct: 63 })
  const hx = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0')
  const L = 2 ** v.n,
    lsb = v.vref / L,
    vin = (v.vref * v.pct) / 100,
    code = Math.min(L - 1, Math.floor(vin / lsb)),
    steps: number[] = []
  let c = 0
  for (let b = v.n - 1; b >= 0; b--) {
    const t = c | (1 << b)
    if (t * lsb <= vin) c = t
    steps.push(t * lsb)
  }
  const xs = Array.from({ length: v.n }, (_, i) => i + 1),
    vs = lin(0, v.vref, 200)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: xs, y: steps, color: C.orange, label: 'DAC trial voltage' },
          { x: [1, v.n], y: [vin, vin], color: C.blue, label: 'Vin' },
        ],
        opts: {
          xlabel: 'clock cycle (one bit decided each)',
          ylabel: 'voltage [V]',
          xr: [1, Math.max(v.n, 2)],
          yr: [0, v.vref],
        },
        mark: [v.n, c * lsb],
      },
      {
        curves: [
          {
            x: vs,
            y: vs.map((x) => (x - Math.floor(x / lsb) * lsb) * 1000),
            color: C.green,
            label: 'quantisation error [mV]',
          },
        ],
        opts: { xlabel: 'Vin [V]', ylabel: 'error [mV]', xr: [0, v.vref] },
      },
    ])
  }
  return (
    <Lab2D
      title="A/D conversion: resolution and successive approximation"
      sub="quantisation step, output code and the binary search of a SAR converter"
      draw={draw}
      readout={`\\text{LSB}=\\dfrac{V_{ref}}{2^n}=${fmt(lsb * 1000, 2)}\\ \\text{mV}\\quad V_{in}=${fmt(vin, 3)}\\ \\text{V}\\Rightarrow\\text{code}=${code}=\\text{${hx(code, 2)}H}\\quad t_{conv}=n\\ \\text{clocks}\\quad \\text{error}\\le1\\ \\text{LSB}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="n"
            label={'n'}
            name="resolution"
            def="Number of output bits. The input range is divided into 2ⁿ steps, and the conversion takes n clocks."
            min={4}
            max={12}
            step={1}
            unit=" bits"
          />
          <Sl
            v={v}
            set={set}
            k="vref"
            label={'V_{ref}'}
            name="reference voltage"
            def="Upper end of the input range. One step is this voltage divided by 2ⁿ."
            min={1}
            max={10}
            step={0.5}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="pct"
            label={'V_{in}'}
            name="input as % of Vref"
            def="Voltage to be converted, as a percentage of the reference voltage."
            min={0}
            max={99}
            step={1}
            unit="%"
          />
          <Note>
            {
              'An n-bit converter divides the reference into 2ⁿ steps of one LSB = Vref/2ⁿ; the digital output for Vin is the integer part of Vin/LSB, so the quantisation error is up to one LSB. The successive-approximation ADC (e.g. ADC0809) tests one bit per clock from the MSB down: it sets the bit, compares the DAC output with Vin and keeps the bit if the DAC is not above Vin; n clocks give an n-bit code, so it is much faster than a counter type (up to 2ⁿ clocks) and cheaper than a flash converter. The 8085 starts conversion with a pulse to START, waits for EOC (end of conversion) and then reads the data with the output-enable. A DAC reverses the mapping: Vout = code × LSB.'
            }
          </Note>
        </>
      }
    />
  )
}
