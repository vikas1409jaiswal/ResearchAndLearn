import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10Feedback() {
  const [v, set] = useVals({ A0: 4, beta: 0.05, fp: 1000, drift: 20 })
  const A0 = 10 ** v.A0,
    b = v.beta,
    T = 1 + A0 * b
  const Af = A0 / T,
    fpf = v.fp * T
  const lf = lin(0, 8, 240),
    fs = lf.map((q) => 10 ** q)
  const open = fs.map((f) => 20 * Math.log10(A0 / Math.hypot(1, f / v.fp))),
    closed = fs.map((f) => 20 * Math.log10(Af / Math.hypot(1, f / fpf)))
  const Aoff = A0 * (1 - v.drift / 100),
    Af2 = Aoff / (1 + Aoff * b),
    dAf = ((Af2 - Af) / Af) * 100
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 24, w: W - 110, h: H - 80 },
      [
        { x: fs, y: open, color: C.blue, label: 'open loop A(jω)' },
        { x: fs, y: closed, color: C.green, label: 'closed loop A_f(jω)' },
        { x: fs, y: fs.map(() => 20 * Math.log10(1 / b)), color: C.axis, label: '1/β', dash: [4, 4] },
      ],
      { xlabel: 'frequency [Hz]', ylabel: 'gain [dB]', logx: true, xr: [1, 1e8], yr: [0, 110] },
    )
    g.fillStyle = C.blue
    g.beginPath()
    g.arc(X(v.fp), Y(20 * Math.log10(A0) - 3), 5, 0, 7)
    g.fill()
    g.fillStyle = C.green
    g.beginPath()
    g.arc(X(fpf), Y(20 * Math.log10(Af) - 3), 5, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Negative feedback: gain, bandwidth, desensitivity"
      sub="A_f = A/(1+Aβ) trades gain for bandwidth and stability of gain"
      draw={draw}
      readout={`A_f=\\dfrac{A}{1+A\\beta}=${fmt(Af, 2)}\\ (\\approx1/\\beta=${fmt(1 / b, 1)})\\quad 1+A\\beta=${fmt(T, 0)}\\quad f_H:\\ ${fmt(v.fp, 0)}\\to${fmt(fpf / 1000, 1)}\\ \\text{kHz}\\quad GBW\\ \\text{const}=${fmt((A0 * v.fp) / 1e6, 1)}\\ \\text{MHz}\\quad A\\ \\text{drops }${v.drift}\\%\\Rightarrow A_f\\ \\text{changes }${fmt(dAf, 3)}\\%`}
      controls={
        <>
          <Slider
            label="\log A_0"
            name="open-loop gain (log10)"
            def="log10 of the open-loop DC gain."
            value={v.A0}
            min={2}
            max={6}
            step={0.1}
            unit=""
            onChange={(x) => set('A0', x)}
          />
          <Slider
            label="\beta"
            name="feedback factor"
            def="Fraction of the output fed back."
            value={v.beta}
            min={0.001}
            max={1}
            step={0.001}
            unit=""
            onChange={(x) => set('beta', x)}
          />
          <Slider
            label="f_p"
            name="open-loop pole"
            def="Dominant pole frequency of the open-loop amplifier."
            value={v.fp}
            min={10}
            max={100000}
            step={10}
            unit=" Hz"
            onChange={(x) => set('fp', x)}
          />
          <Slider
            label="\Delta A"
            name="gain drift"
            def="Fractional drop of the open-loop gain (ageing, temperature)."
            value={v.drift}
            min={0}
            max={80}
            step={1}
            unit=" %"
            onChange={(x) => set('drift', x)}
          />
          <Note>
            Negative feedback divides the gain by the amount of feedback 1 + Aβ, multiplies the bandwidth by
            the same factor (gain–bandwidth product stays constant), and reduces the sensitivity of the
            closed-loop gain to open-loop changes by the same factor: dA_f/A_f = (dA/A)/(1+Aβ). It also lowers
            distortion and noise generated inside the loop and alters input/output resistances according to
            the topology. In the limit Aβ ≫ 1 the gain depends only on the feedback network: A_f ≈ 1/β.
          </Note>
        </>
      }
    />
  )
}
