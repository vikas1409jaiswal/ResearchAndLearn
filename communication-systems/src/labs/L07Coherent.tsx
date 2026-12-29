import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L07Coherent() {
  const [v, set] = useVals({ phi: 30, df: 0 })
  const ph = (v.phi * Math.PI) / 180,
    ts = lin(0, 0.4, 400),
    m = (t: number) => Math.cos(2 * Math.PI * 5 * t),
    y = (t: number) => m(t) * Math.cos(2 * Math.PI * v.df * t + ph),
    phs = lin(0, 89, 100),
    snr = 20 * Math.log10(Math.max(Math.cos(ph), 1e-3))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ts, y: ts.map(m), color: C.axis, label: 'message m(t)' },
          { x: ts, y: ts.map(y), color: C.orange, label: 'detector output' },
        ],
        opts: { xlabel: 'time [s]', ylabel: 'amplitude', xr: [0, 0.4], yr: [-1.2, 1.2] },
      },
      {
        curves: [
          {
            x: phs,
            y: phs.map((p) => Math.cos((p * Math.PI) / 180)),
            color: C.blue,
            label: 'output amplitude cos φ',
          },
        ],
        opts: { xlabel: 'phase error [deg]', ylabel: 'relative amplitude', xr: [0, 90], yr: [0, 1.05] },
        mark: [v.phi, Math.cos(ph)],
      },
    ])
  }
  return (
    <Lab2D
      title="Coherent detection and local-oscillator error"
      sub="DSB-SC demodulation with a phase or frequency error in the carrier"
      draw={draw}
      readout={`y(t)=\\tfrac12m(t)\\cos(2\\pi\\Delta f\\,t+\\phi)\\quad \\text{amplitude}\\propto\\cos\\phi=${fmt(Math.cos(ph), 3)}\\quad \\text{power change}=${fmt(snr, 2)}\\ \\text{dB}\\quad \\text{SSB: quadrature term }\\tfrac12\\hat m\\sin\\phi`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="phi"
            label={'\\phi'}
            name="phase error"
            def="Angle between the receiver's local carrier and the incoming carrier. The output amplitude falls as its cosine and vanishes at 90°."
            min={0}
            max={90}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="df"
            label={'\\Delta f'}
            name="frequency error"
            def="Difference in frequency between the local and the incoming carrier. The output is multiplied by a cosine of this frequency, so it fades out twice in each of its cycles."
            min={0}
            max={20}
            step={0.5}
            unit=" Hz"
          />
          <Note>
            {
              'A DSB-SC signal m(t) cos ωc t multiplied by the local carrier cos(ωc t + φ) and low-pass filtered gives ½ m(t) cos φ: a constant phase error attenuates the output by cos φ (and the power by cos² φ), and at φ = 90° the message vanishes (quadrature null). A frequency error Δf makes the output beat as cos(2πΔf t), so the message fades in and out. For SSB the same error also adds a quadrature (Hilbert-transform) term ½ m̂(t) sin φ, a distortion that speech tolerates but data does not. This is why DSB-SC needs a carrier-recovery loop (a Costas loop or squaring loop), while AM with a carrier lets a simple envelope detector work without any synchronisation.'
            }
          </Note>
        </>
      }
    />
  )
}
