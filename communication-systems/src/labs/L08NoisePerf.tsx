import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L08NoisePerf() {
  const [v, set] = useVals({ mu: 1, beta: 5, snr: 25 })
  const xs = lin(0, 40, 80),
    dB = (x: number) => 10 * Math.log10(x),
    cn = (s: number) => s - dB(2 * (v.beta + 1)),
    fmo = (s: number) => {
      const cnr = cn(s),
        g = dB(1.5 * v.beta * v.beta) + s
      return cnr >= 10 ? g : g - 3 * (10 - cnr)
    },
    amo = (s: number) => dB((v.mu * v.mu) / (2 + v.mu * v.mu)) + s,
    gAM = dB((v.mu * v.mu) / (2 + v.mu * v.mu)),
    gFM = dB(1.5 * v.beta * v.beta),
    thr = 10 + dB(2 * (v.beta + 1)),
    cnrNow = cn(v.snr)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: xs, y: xs, color: C.green, label: 'DSB-SC / SSB' },
          { x: xs, y: xs.map(amo), color: C.blue, label: 'AM (envelope)' },
          { x: xs, y: xs.map(fmo), color: C.orange, label: 'FM' },
        ],
        opts: { xlabel: 'reference SNR = Ptx/(N0 W) [dB]', ylabel: 'output SNR [dB]', xr: [0, 40] },
        mark: [v.snr, fmo(v.snr)],
      },
    ])
  }
  return (
    <Lab2D
      title="Noise performance of analogue modulation"
      sub="output SNR against channel SNR: DSB-SC, AM, FM and the FM threshold"
      draw={draw}
      readout={`\\text{figure of merit: DSB}=1\\ (0\\ \\text{dB});\\ \\text{AM}=\\dfrac{\\mu^2}{2+\\mu^2}=${fmt(gAM, 1)}\\ \\text{dB};\\ \\text{FM}=\\tfrac32\\beta^2=${fmt(gFM, 1)}\\ \\text{dB}\\quad B_T=2(\\beta+1)W\\quad \\text{FM threshold at ref. SNR}\\approx${fmt(thr, 1)}\\ \\text{dB}\\ (\\text{CNR now }${fmt(cnrNow, 1)}\\ \\text{dB})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="mu"
            label={'\\mu'}
            name="AM modulation factor"
            def="Peak message amplitude divided by the carrier amplitude, in AM. More modulation puts more of the power into the sidebands."
            min={0.1}
            max={1}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="beta"
            label={'\\beta'}
            name="FM deviation ratio"
            def="Peak frequency deviation divided by the message bandwidth, in FM. A larger ratio improves the output SNR but needs more bandwidth and raises the threshold."
            min={0.5}
            max={10}
            step={0.5}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="snr"
            label={'SNR_{ref}'}
            name="channel SNR (reference)"
            def="Received power divided by the noise power in the message bandwidth. It is the common reference for comparing the systems."
            min={0}
            max={40}
            step={1}
            unit=" dB"
          />
          <Note>
            {
              'Comparing systems at the same transmitted power and the same message bandwidth W, with white noise N0: coherent DSB-SC and SSB give output SNR equal to the reference Ptx/(N0 W); AM wastes power in the carrier, so its figure of merit μ²/(2+μ²) is at most 1/3 (for a sinusoidal message at 100 % modulation); wideband FM gives 3β²/2 (sinusoidal message), a large gain bought with bandwidth B_T = 2(β+1)W. The gain holds only above the FM threshold (carrier-to-noise ratio in the IF band of about 10 dB); below it clicks appear and the output SNR collapses. Here the sub-threshold slope is modelled approximately as 3 dB per dB. Trading bandwidth for SNR is the theme later quantified by Shannon.'
            }
          </Note>
        </>
      }
    />
  )
}
