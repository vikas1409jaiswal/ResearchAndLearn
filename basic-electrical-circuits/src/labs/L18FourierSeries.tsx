import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

/** Returns harmonic amplitude c_n (peak), term function and exact rms / dc for a waveform of peak A and period 2π. */
function series(kind: string, A: number) {
  const term = (n: number, t: number): number => {
    if (kind === 'square') return n % 2 ? ((4 * A) / (Math.PI * n)) * Math.sin(n * t) : 0
    if (kind === 'tri')
      return n % 2
        ? ((8 * A) / (Math.PI * Math.PI * n * n)) * (((n - 1) / 2) % 2 ? -1 : 1) * Math.sin(n * t)
        : 0
    if (kind === 'saw') return ((2 * A) / (Math.PI * n)) * (n % 2 ? 1 : -1) * Math.sin(n * t)
    return n % 2 ? 0 : (-(4 * A) / (Math.PI * (n * n - 1))) * Math.cos(n * t) // full-wave rectified |A sin t|
  }
  const amp = (n: number) => Math.abs(term(n, Math.PI / (2 * n)) + term(n, 0)) // peak of each term (sin or cos form)
  const dc = kind === 'rect' ? (2 * A) / Math.PI : 0
  const rms = kind === 'square' ? A : kind === 'rect' ? A / Math.SQRT2 : A / Math.sqrt(3)
  return { term, amp, dc, rms }
}
export default function L18FourierSeries() {
  const [v, set] = useVals({ kind: 'square', N: 7, A: 1 })
  const s = series(v.kind, v.A)
  const ts = Array.from({ length: 400 }, (_, i) => (i / 399) * 4 * Math.PI)
  const exact = (t: number) => {
    const u = ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
    if (v.kind === 'square') return u < Math.PI ? v.A : -v.A
    if (v.kind === 'saw') return v.A * (u / Math.PI - (u < Math.PI ? 0 : 2))
    if (v.kind === 'rect') return Math.abs(v.A * Math.sin(u))
    return (
      v.A *
      (u < Math.PI / 2
        ? (2 / Math.PI) * u
        : u < 1.5 * Math.PI
          ? 2 - (2 / Math.PI) * u
          : (2 / Math.PI) * u - 4)
    )
  }
  const part = (t: number) => {
    let y = s.dc
    for (let n = 1; n <= v.N; n++) y += s.term(n, t)
    return y
  }
  const ys = ts.map(part),
    ex = ts.map(exact)
  const amps = Array.from({ length: 15 }, (_, i) => s.amp(i + 1))
  const c1 = amps[0],
    thd = c1 > 0 ? Math.sqrt(Math.max(0, s.rms ** 2 - s.dc ** 2 - (c1 * c1) / 2)) / (c1 / Math.SQRT2) : NaN
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hh = (H - 100) * 0.6
    plotBox(
      g,
      { x: 56, y: 20, w: W - 76, h: hh },
      [
        { x: ts, y: ex, color: C.green, dash: [5, 4], label: 'waveform' },
        { x: ts, y: ys, color: C.blue, label: `sum of ${v.N} harmonics` },
      ],
      { xlabel: 'ωt [rad]' },
    )
    const by = 20 + hh + 36,
      bh = H - by - 34,
      bw = (W - 90) / 15
    text(g, 'harmonic amplitudes c_n', 56, by - 8, C.text, 12)
    const m = Math.max(0.01, ...amps)
    amps.forEach((a, i) => {
      const h = (a / m) * bh,
        x = 60 + i * bw
      g.fillStyle = i < v.N ? C.orange : C.grid
      g.fillRect(x + 3, by + bh - h, bw - 6, h)
      text(g, `${i + 1}`, x + bw / 2 - 3, by + bh + 14, C.text, 10)
    })
  }
  const peak = Math.max(...ys)
  return (
    <Lab2D
      title="Fourier series: building waveforms from harmonics"
      sub="f(t) = a₀ + Σ (a_n cos nωt + b_n sin nωt)"
      draw={draw}
      readout={`a_0=${fmt(s.dc, 3)}\\quad c_1=${fmt(c1, 3)}\\quad V_{rms}=${fmt(s.rms, 3)}\\ (\\text{Parseval})\\quad THD=${Number.isFinite(thd) ? fmt(thd * 100, 1) : '\\text{n/a}'}\\%\\quad \\text{peak of sum}=${fmt(peak, 3)}`}
      controls={
        <>
          <Choice
            label="Waveform"
            value={v.kind}
            options={[
              ['square', 'square'],
              ['tri', 'triangle'],
              ['saw', 'sawtooth'],
              ['rect', 'full-wave rectified'],
            ]}
            onChange={(x) => set('kind', x)}
          />
          <Slider
            label="N"
            name="harmonics"
            def="Number of harmonics included in the partial sum (the orange bars below)."
            value={v.N}
            min={1}
            max={15}
            step={1}
            unit=""
            onChange={(x) => set('N', x)}
          />
          <Slider
            label="A"
            name="peak amplitude"
            def="Peak value of the waveform."
            value={v.A}
            min={0.5}
            max={5}
            step={0.5}
            unit=""
            onChange={(x) => set('A', x)}
          />
          <Note>
            Waveforms with sharp edges (square, sawtooth) have slowly decaying harmonics (1/n) and show the
            Gibbs overshoot (~9 % of the jump) however many terms you add. The triangle's harmonics fall as
            1/n², so a few terms are already very close. Even symmetry gives only cosines, odd symmetry only
            sines, half-wave symmetry only odd harmonics.
          </Note>
        </>
      }
    />
  )
}
