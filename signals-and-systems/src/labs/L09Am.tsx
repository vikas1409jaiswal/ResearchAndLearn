import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L09Am() {
  const [v, set] = useVals({ mu: 0.7, fm: 1, fc: 12 })
  const T = 3,
    ts = lin(0, T, 1200)
  const m = (t: number) => Math.cos(2 * Math.PI * v.fm * t)
  const s = ts.map((t) => (1 + v.mu * m(t)) * Math.cos(2 * Math.PI * v.fc * t))
  const env = ts.map((t) => 1 + v.mu * m(t)),
    envNeg = env.map((e) => -e)
  const detected = ts.map((t) => Math.abs(1 + v.mu * m(t))) // ideal envelope detector output
  const over = v.mu > 1,
    eff = (v.mu * v.mu) / (2 + v.mu * v.mu)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const h2 = (H - 110) / 2
    plotBox(
      g,
      { x: 60, y: 24, w: W * 0.62, h: h2 },
      [
        { x: ts, y: s, color: C.blue, label: 's(t) = [1 + μ m(t)] cos ωc t' },
        { x: ts, y: env, color: C.orange, label: 'envelope' },
        { x: ts, y: envNeg, color: C.orange },
      ],
      { xr: [0, T], yr: [-2.2, 2.2] },
    )
    plotBox(
      g,
      { x: 60, y: 24 + h2 + 50, w: W * 0.62, h: h2 },
      [
        {
          x: ts,
          y: detected,
          color: C.green,
          label: over ? 'detector output (distorted!)' : 'envelope-detector output ≈ 1 + μ m(t)',
        },
      ],
      { xlabel: 'time [s]', xr: [0, T], yr: [0, 2.2] },
    )
    const bx = 60 + W * 0.62 + 60,
      bw = W - bx - 30,
      by = 60 + h2 * 2 - 40,
      fmax = v.fc + 3 * v.fm
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(bx, by)
    g.lineTo(bx + bw, by)
    g.stroke()
    const line = (f: number, amp: number, col: string, lab: string) => {
      const x = bx + (f / fmax) * bw,
        hh = amp * 130
      g.strokeStyle = col
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(x, by)
      g.lineTo(x, by - hh)
      g.stroke()
      text(g, lab, x - 14, by + 16, col, 11)
    }
    line(v.fc, 1, C.blue, 'fc')
    line(v.fc - v.fm, v.mu / 2, C.orange, 'fc−fm')
    line(v.fc + v.fm, v.mu / 2, C.orange, 'fc+fm')
    text(g, 'spectrum (positive f)', bx, 40, C.text, 12)
  }
  return (
    <Lab2D
      title="Amplitude modulation (AM)"
      sub="message on a carrier: spectrum shifts to ±f_c; envelope detection needs μ ≤ 1"
      draw={draw}
      readout={`\\mu=${fmt(v.mu, 2)}\\quad \\text{bandwidth}=2f_m=${fmt(2 * v.fm, 1)}\\ \\text{Hz}\\quad \\text{power in sidebands}=\\dfrac{\\mu^2}{2+\\mu^2}=${fmt(eff * 100, 1)}\\%\\quad \\text{${over ? 'over-modulated: envelope detector fails' : 'distortion-free detection'}}`}
      controls={
        <>
          <Slider
            label="\mu"
            name="modulation index"
            def="Ratio of message amplitude to carrier amplitude; above 1 the envelope crosses zero (over-modulation)."
            value={v.mu}
            min={0}
            max={1.6}
            step={0.05}
            unit=""
            onChange={(q) => set('mu', q)}
          />
          <Slider
            label="f_m"
            name="message frequency"
            def="Frequency of the (single-tone) message."
            value={v.fm}
            min={0.5}
            max={3}
            step={0.1}
            unit=" Hz"
            onChange={(q) => set('fm', q)}
          />
          <Slider
            label="f_c"
            name="carrier frequency"
            def="Carrier frequency (much greater than f_m)."
            value={v.fc}
            min={6}
            max={30}
            step={1}
            unit=" Hz"
            onChange={(q) => set('fc', q)}
          />
          <Note>
            Multiplying m(t) by cos ω_c t shifts its spectrum to ±f_c (frequency-shift property): the spectrum
            has the carrier plus two sidebands at f_c ± f_m, so the bandwidth is twice that of the message.
            Conventional AM adds the carrier ("1 + μm(t)") so a simple envelope detector (diode + RC) recovers
            m(t) — but only if 1 + μm(t) stays positive, i.e. μ ≤ 1. Only the sidebands carry information, so
            at best one third of the power (μ=1) is useful.
          </Note>
        </>
      }
    />
  )
}
