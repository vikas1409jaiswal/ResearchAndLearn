import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L06PCM() {
  const [v, set] = useVals({ n: 4, A: 1, fs: 8000 })
  const L = 2 ** v.n,
    dl = 2 / L,
    q = (x: number) => Math.max(-1 + dl / 2, Math.min(1 - dl / 2, dl * (Math.floor(x / dl) + 0.5))),
    N = 4000
  let ps = 0,
    pe = 0
  for (let i = 0; i < N; i++) {
    const x = v.A * Math.sin(((2 * Math.PI * 7 * i) / N) * 13.37),
      e = q(x) - x
    ps += x * x
    pe += e * e
  }
  const meas = 10 * Math.log10(ps / pe),
    th = 6.02 * v.n + 1.76 + 20 * Math.log10(v.A),
    ts = lin(0, 1, 300),
    ns = lin(1, 12, 12)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          {
            x: ts,
            y: ts.map((t) => v.A * Math.sin(2 * Math.PI * 2 * t)),
            color: C.orange,
            label: 'analogue',
          },
          {
            x: ts,
            y: ts.map((t) => q(v.A * Math.sin(2 * Math.PI * 2 * t))),
            color: C.blue,
            label: 'quantised',
          },
        ],
        opts: { xlabel: 'time [two signal periods]', ylabel: 'amplitude', xr: [0, 1], yr: [-1.1, 1.1] },
      },
      {
        curves: [
          {
            x: ns,
            y: ns.map((b) => 6.02 * b + 1.76 + 20 * Math.log10(v.A)),
            color: C.green,
            label: 'SQNR [dB]',
          },
        ],
        opts: { xlabel: 'bits per sample n', ylabel: 'SQNR [dB]', xr: [1, 12] },
        mark: [v.n, th],
      },
    ])
  }
  return (
    <Lab2D
      title="Pulse-code modulation and quantisation noise"
      sub="uniform quantiser; SQNR = 6.02 n + 1.76 dB for a full-scale sine"
      draw={draw}
      readout={`L=2^n=${L}\\ \\text{levels}\\quad \\Delta=2/L=${fmt(dl, 4)}\\quad \\text{SQNR}=6.02n+1.76+20\\log A=${fmt(th, 1)}\\ \\text{dB}\\ (\\text{measured }${fmt(meas, 1)})\\quad R_b=nf_s=${fmt((v.n * v.fs) / 1000, 0)}\\ \\text{kbit/s}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="n"
            label={'n'}
            name="bits per sample"
            def="Length of the binary code for each sample. It gives 2ⁿ levels, and every extra bit improves the SQNR by about 6 dB."
            min={1}
            max={12}
            step={1}
            unit=" bits"
          />
          <Sl
            v={v}
            set={set}
            k="A"
            label={'A'}
            name="sine amplitude (fraction of full scale)"
            def="Peak of the sine divided by the largest input the quantiser accepts. A small signal uses few levels, so its SQNR is lower."
            min={0.05}
            max={1}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="fs"
            label={'f_s'}
            name="sampling rate"
            def="Samples taken each second. The bit rate is this rate times the bits per sample."
            min={4000}
            max={48000}
            step={1000}
            unit=" Hz"
          />
          <Note>
            {
              'A uniform quantiser with step Δ = 2/L over the range ±1 has noise power Δ²/12 (the error is uniform on ±Δ/2). A full-scale sine has power ½, so SQNR = (1/2)/(Δ²/12) = 1.5 L² = 6.02 n + 1.76 dB: each extra bit buys about 6 dB, while the bit rate grows only linearly (n fs). A smaller signal loses 20 log A dB, so weak speech suffers: the reason for companding (µ-law/A-law), which makes the step size grow with the signal so SQNR is nearly independent of level. The time plot shows the staircase approximation; the measured value is computed numerically.'
            }
          </Note>
        </>
      }
    />
  )
}
