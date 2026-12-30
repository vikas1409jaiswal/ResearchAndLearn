import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L19FourierTransform() {
  const [v, set] = useVals({ kind: 'rect', tau: 1, A: 1 })
  const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x)
  const f = (t: number) =>
    v.kind === 'rect'
      ? Math.abs(t) <= v.tau / 2
        ? v.A
        : 0
      : v.kind === 'exp'
        ? t >= 0
          ? v.A * Math.exp(-t / v.tau)
          : 0
        : v.A * Math.exp(-(t * t) / ((2 * v.tau * v.tau) / 4))
  const F = (w: number) =>
    v.kind === 'rect'
      ? Math.abs(v.A * v.tau * sinc((w * v.tau) / 2))
      : v.kind === 'exp'
        ? v.A / Math.hypot(1 / v.tau, w)
        : v.A * (v.tau / 2) * Math.sqrt(2 * Math.PI) * Math.exp(-((v.tau / 2) ** 2 * w * w) / 2)
  const Tm = 4 * Math.max(v.tau, 0.5),
    ts = Array.from({ length: 300 }, (_, i) => -Tm / 2 + (i / 299) * Tm * (v.kind === 'exp' ? 1.2 : 1))
  const Wm = (v.kind === 'exp' ? 12 : 10 * Math.PI) / v.tau,
    ws = Array.from({ length: 400 }, (_, i) => -Wm + (i / 399) * 2 * Wm)
  const bw = v.kind === 'rect' ? (2 * Math.PI) / v.tau : v.kind === 'exp' ? 1 / v.tau : 2 / v.tau
  const energy =
    v.kind === 'rect'
      ? v.A * v.A * v.tau
      : v.kind === 'exp'
        ? (v.A * v.A * v.tau) / 2
        : v.A * v.A * (v.tau / 2) * Math.sqrt(Math.PI)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hh = (H - 100) / 2
    plotBox(g, { x: 56, y: 20, w: W - 76, h: hh }, [{ x: ts, y: ts.map(f), color: C.blue, label: 'f(t)' }], {
      xlabel: 't [s]',
    })
    plotBox(
      g,
      { x: 56, y: 20 + hh + 40, w: W - 76, h: hh },
      [{ x: ws, y: ws.map(F), color: C.orange, label: '|F(ω)|' }],
      { xlabel: 'ω [rad/s]' },
    )
  }
  return (
    <Lab2D
      title="Fourier transform: time width versus bandwidth"
      sub="F(ω) = ∫ f(t) e^{−jωt} dt"
      draw={draw}
      readout={`\\text{bandwidth}\\approx${fmt(bw, 2)}\\ \\text{rad/s}\\quad \\text{width}\\times\\text{bandwidth}\\approx${fmt(bw * v.tau, 2)}\\quad E=\\int f^2dt=\\frac{1}{2\\pi}\\int|F|^2d\\omega=${fmt(energy, 3)}\\ \\text{J}`}
      controls={
        <>
          <Choice
            label="Signal"
            value={v.kind}
            options={[
              ['rect', 'rectangular pulse'],
              ['exp', 'decaying exponential'],
              ['gauss', 'Gaussian'],
            ]}
            onChange={(x) => set('kind', x)}
          />
          <Slider
            label="\tau"
            name="time scale"
            def="Pulse width (rect), time constant (exponential) or width parameter (Gaussian)."
            value={v.tau}
            min={0.2}
            max={4}
            step={0.1}
            unit=" s"
            onChange={(x) => set('tau', x)}
          />
          <Slider
            label="A"
            name="amplitude"
            def="Height of the signal."
            value={v.A}
            min={0.5}
            max={3}
            step={0.5}
            unit=""
            onChange={(x) => set('A', x)}
          />
          <Note>
            A narrow pulse has a wide spectrum and vice versa — bandwidth × duration stays roughly constant.
            The rectangular pulse gives the sinc spectrum A τ sinc(ωτ/2) with nulls at 2πk/τ; the one-sided
            exponential gives a first-order low-pass shape; the Gaussian is its own transform shape. Parseval:
            energy is the same computed in time or frequency.
          </Note>
        </>
      }
    />
  )
}
