import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10Capacity() {
  const [v, set] = useVals({ B: 100, snr: 20 })
  const s = 10 ** (v.snr / 10),
    Cap = v.B * Math.log2(1 + s),
    eta = Cap / v.B,
    eb = (e: number) => 10 * Math.log10((2 ** e - 1) / e),
    ss = lin(-5, 40, 90),
    es = lin(0.05, 8, 160),
    ebnow = eb(eta)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          {
            x: ss,
            y: ss.map((d) => Math.log2(1 + 10 ** (d / 10))),
            color: C.orange,
            label: 'C/B [bit/s/Hz]',
          },
        ],
        opts: { xlabel: 'SNR [dB]', ylabel: 'spectral efficiency [bit/s/Hz]', xr: [-5, 40] },
        mark: [v.snr, eta],
      },
      {
        curves: [
          { x: es.map(eb), y: es, color: C.blue, label: 'capacity boundary' },
          { x: [-1.59, -1.59], y: [0, 8], color: C.red, label: '−1.59 dB' },
        ],
        opts: { xlabel: 'Eb/N0 [dB]', ylabel: 'spectral efficiency [bit/s/Hz]', xr: [-2, 20], yr: [0, 8] },
        mark: [ebnow, eta],
      },
    ])
  }
  return (
    <Lab2D
      title="Shannon capacity and the power–bandwidth trade-off"
      sub="C = B log₂(1 + SNR); the −1.59 dB limit on Eb/N0"
      draw={draw}
      readout={`C=B\\log_2(1+\\text{SNR})=${fmt(Cap, 1)}\\ \\text{kbit/s}\\quad \\dfrac CB=${fmt(eta, 2)}\\ \\text{bit/s/Hz}\\quad \\dfrac{E_b}{N_0}\\Big|_{min}=\\dfrac{2^{C/B}-1}{C/B}=${fmt(ebnow, 2)}\\ \\text{dB}\\quad \\lim_{B\\to\\infty}=\\ln2=-1.59\\ \\text{dB}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="B"
            label={'B'}
            name="bandwidth"
            def="Width of the frequency band the channel passes. At a fixed SNR, capacity is proportional to it."
            min={1}
            max={1000}
            step={1}
            unit=" kHz"
          />
          <Sl
            v={v}
            set={set}
            k="snr"
            label={'SNR'}
            name="signal-to-noise ratio"
            def="Signal power divided by noise power in the channel band. At high SNR, each extra 3 dB adds only about 1 bit/s per hertz."
            min={-5}
            max={40}
            step={1}
            unit=" dB"
          />
          <Note>
            {
              'For a bandlimited channel with additive white Gaussian noise, error-free communication is possible at any rate below C = B log2(1 + S/N0B) and impossible above it. At low SNR capacity is linear in power; at high SNR it grows only logarithmically (6 dB per bit/s/Hz), so bandwidth is the more effective resource there. With Eb = S/Rb and Rb = C: Eb/N0 = (2^η − 1)/η, which falls toward ln 2 = −1.59 dB as η → 0 (infinite bandwidth): no amount of bandwidth lets you operate below this. Real modems (BPSK, QPSK, QAM with coding) are compared with this boundary; modern turbo and LDPC codes get within about 1 dB.'
            }
          </Note>
        </>
      }
    />
  )
}
