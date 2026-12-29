import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L09RaisedCosine() {
  const [v, set] = useVals({ a: 0.35, Rs: 10 })
  const rc = (x: number) => {
      const s = Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x),
        d = 1 - (2 * v.a * x) ** 2
      return Math.abs(d) < 1e-6
        ? (Math.PI / 4) * (Math.abs(x) < 1e-9 ? 1 : s)
        : (s * Math.cos(Math.PI * v.a * x)) / d
    },
    xs = lin(-4, 4, 400),
    fs = lin(-1, 1, 400)
  const Hf = (f: number) => {
      const af = Math.abs(f),
        lo = (1 - v.a) / 2,
        hi = (1 + v.a) / 2
      return af <= lo ? 1 : af >= hi ? 0 : 0.5 * (1 + Math.cos((Math.PI / v.a) * (af - lo)))
    },
    bw = ((1 + v.a) * v.Rs) / 2,
    side = Math.abs(rc(2.5))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: xs, y: xs.map(rc), color: C.orange, label: 'h(t)' },
          { x: [-4, 4], y: [0, 0], color: C.axis, label: '' },
        ],
        opts: { xlabel: 'time t / T', ylabel: 'h(t)', xr: [-4, 4], yr: [-0.3, 1.1] },
        mark: [0, 1],
      },
      {
        curves: [{ x: fs, y: fs.map(Hf), color: C.blue, label: 'H(f)' }],
        opts: { xlabel: 'frequency f T', ylabel: 'H(f) / H(0)', xr: [-1, 1], yr: [0, 1.1] },
      },
    ])
  }
  return (
    <Lab2D
      title="Raised-cosine pulse and zero ISI"
      sub="Nyquist’s criterion: the pulse is zero at every other symbol instant"
      draw={draw}
      readout={`h(t)=\\text{sinc}(t/T)\\dfrac{\\cos(\\pi\\alpha t/T)}{1-(2\\alpha t/T)^2}\\quad B=\\dfrac{(1+\\alpha)R_s}{2}=${fmt(bw, 2)}\\ \\text{kHz}\\quad \\text{tail at }t=2.5T:\\ ${fmt(side, 4)}\\quad \\text{(zeros at }t=\\pm T,\\pm2T,\\dots)`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label={'\\alpha'}
            name="roll-off factor"
            def="Extra bandwidth beyond the Nyquist minimum, as a fraction of that minimum. A larger value gives smaller pulse tails and tolerates more timing error."
            min={0}
            max={1}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="Rs"
            label={'R_s'}
            name="symbol rate"
            def="Pulses sent each second. The minimum bandwidth without intersymbol interference is half this rate."
            min={1}
            max={100}
            step={1}
            unit=" kbaud"
          />
          <Note>
            {
              'Intersymbol interference vanishes if the overall pulse satisfies h(nT) = 0 for n ≠ 0 (Nyquist’s first criterion). The minimum bandwidth is Rs/2 for the ideal sinc pulse (α = 0), but its slowly decaying tails (1/t) make timing errors disastrous. The raised-cosine spectrum has a smooth roll-off over a band set by α between (1−α)/2T and (1+α)/2T; the pulse decays as 1/t³ for α > 0, so the eye is far less sensitive to sampling-time error, at the cost of a bandwidth (1+α)Rs/2. In practice the raised cosine is split as a root-raised-cosine at the transmitter and again at the receiver (matched filter).'
            }
          </Note>
        </>
      }
    />
  )
}
