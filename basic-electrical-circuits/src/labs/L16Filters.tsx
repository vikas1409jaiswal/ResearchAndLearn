import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L16Filters() {
  const [v, set] = useVals({ type: 'bp', R: 50, L: 10, C: 10 }) // mH, µF
  const L = v.L * 1e-3,
    Cc = v.C * 1e-6,
    f0 = 1 / (2 * Math.PI * Math.sqrt(L * Cc)),
    Q = (1 / v.R) * Math.sqrt(L / Cc),
    bw = f0 / Q
  const H = (f: number): [number, number] => {
    const w = 2 * Math.PI * f,
      a = 1 - w * w * L * Cc,
      b = w * v.R * Cc // denominator a + jb
    let nr = 1,
      ni = 0
    if (v.type === 'bp') {
      nr = 0
      ni = b
    } else if (v.type === 'hp') {
      nr = -w * w * L * Cc
    } else if (v.type === 'notch') {
      nr = a
    }
    const d = a * a + b * b
    return [(nr * a + ni * b) / d, (ni * a - nr * b) / d]
  }
  const fs = Array.from({ length: 200 }, (_, i) => (f0 / 100) * Math.pow(10000, i / 199)),
    hs = fs.map(H)
  const mag = hs.map(([r, i]) => 20 * Math.log10(Math.max(Math.hypot(r, i), 1e-5))),
    ph = hs.map(([r, i]) => (Math.atan2(i, r) * 180) / Math.PI)
  const draw = (g: CanvasRenderingContext2D, W: number, Hh: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, Hh)
    const hh = (Hh - 100) / 2
    plotBox(
      g,
      { x: 62, y: 20, w: W - 80, h: hh },
      [
        { x: fs, y: mag, color: C.blue, label: '|H| [dB]' },
        { x: [f0, f0], y: [-60, 20], color: C.orange, dash: [4, 4], label: 'f₀' },
      ],
      { xlabel: '', yr: [-60, 20], logx: true },
    )
    plotBox(
      g,
      { x: 62, y: 20 + hh + 40, w: W - 80, h: hh },
      [{ x: fs, y: ph, color: C.green, label: 'phase [deg]' }],
      { xlabel: 'f [Hz]', yr: [-180, 180], logx: true },
    )
  }
  return (
    <Lab2D
      title="Frequency response of series RLC filters"
      sub="H = output / input, Bode plot"
      draw={draw}
      readout={`f_0=\\frac{1}{2\\pi\\sqrt{LC}}=${fmt(f0, 1)}\\ \\text{Hz}\\quad Q=\\frac{1}{R}\\sqrt{\\frac{L}{C}}=${fmt(Q, 2)}\\quad BW=\\frac{f_0}{Q}=${fmt(bw, 1)}\\ \\text{Hz}\\quad \\zeta=\\frac{1}{2Q}=${fmt(1 / (2 * Q), 2)}`}
      controls={
        <>
          <Choice
            label="Filter type"
            value={v.type}
            options={[
              ['lp', 'low-pass (across C)'],
              ['bp', 'band-pass (across R)'],
              ['hp', 'high-pass (across L)'],
              ['notch', 'notch (across L+C)'],
            ]}
            onChange={(x) => set('type', x)}
          />
          <Slider
            label="R"
            name="resistance"
            def="Series resistance; sets the damping and the quality factor."
            value={v.R}
            min={1}
            max={500}
            step={1}
            unit=" Ω"
            onChange={(x) => set('R', x)}
          />
          <Slider
            label="L"
            name="inductance"
            def="Series inductance in mH."
            value={v.L}
            min={1}
            max={100}
            step={1}
            unit=" mH"
            onChange={(x) => set('L', x)}
          />
          <Slider
            label="C"
            name="capacitance"
            def="Series capacitance in µF."
            value={v.C}
            min={0.1}
            max={100}
            step={0.1}
            unit=" µF"
            onChange={(x) => set('C', x)}
          />
          <Note>
            One series RLC gives four filters depending on where you take the output. At f₀ the L and C
            reactances cancel. A larger Q (smaller R) means a narrower, peakier response (bandwidth f₀/Q).
            Slopes are 20 dB/decade per order: band-pass 20, low/high-pass 40 beyond f₀.
          </Note>
        </>
      }
    />
  )
}
