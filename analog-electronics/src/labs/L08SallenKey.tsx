import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** Equal-component Sallen–Key second-order filter: ω0 = 1/RC, Q = 1/(3−K). */
export default function L08SallenKey() {
  const [kind, setKind] = useState<'lp' | 'hp'>('lp')
  const [v, set] = useVals({ R: 10, Cn: 16, K: 1.586 })
  const f0 = 1 / (2 * Math.PI * v.R * 1e3 * v.Cn * 1e-9),
    Q = v.K < 3 ? 1 / (3 - v.K) : Infinity
  const mag = (f: number) => {
    const x = f / f0,
      den = [1 - x * x, x * (3 - v.K)]
    const m = Math.hypot(den[0], den[1])
    return kind === 'lp' ? v.K / m : (v.K * x * x) / m
  }
  const lf = lin(Math.log10(f0) - 2, Math.log10(f0) + 2, 240),
    fs = lf.map((q) => 10 ** q),
    dB = fs.map((f) => 20 * Math.log10(mag(f)))
  const peak = Math.max(...dB)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 24, w: W - 110, h: H - 80 },
      [{ x: fs, y: dB, color: C.blue, label: '|H(jω)| [dB]' }],
      {
        xlabel: 'frequency [Hz]',
        ylabel: 'gain [dB]',
        logx: true,
        xr: [fs[0], fs[fs.length - 1]],
        yr: [-60, 30],
      },
    )
    g.strokeStyle = C.orange
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(X(f0), Y(-60))
    g.lineTo(X(f0), Y(30))
    g.stroke()
    g.setLineDash([])
  }
  return (
    <Lab2D
      title="Active filter: second-order Sallen–Key"
      sub="an op-amp, two Rs and two Cs; Q is set by the amplifier gain K"
      draw={draw}
      readout={`f_0=\\dfrac1{2\\pi RC}=${fmt(f0, 0)}\\ \\text{Hz}\\quad Q=\\dfrac1{3-K}=${Number.isFinite(Q) ? fmt(Q, 2) : '\\infty\\ (\\text{oscillates})'}\\quad \\text{passband gain}=${fmt(20 * Math.log10(kind === 'lp' ? v.K : v.K), 1)}\\ \\text{dB}\\quad \\text{peak}=${fmt(peak, 1)}\\ \\text{dB}\\quad \\text{slope}=\\mp40\\ \\text{dB/dec}`}
      controls={
        <>
          <Choice
            label="Filter type"
            value={kind}
            onChange={setKind}
            options={[
              ['lp', 'Low-pass'],
              ['hp', 'High-pass'],
            ]}
          />
          <Slider
            label="R"
            name="resistance"
            def="Both resistors equal."
            value={v.R}
            min={1}
            max={100}
            step={1}
            unit=" kΩ"
            onChange={(x) => set('R', x)}
          />
          <Slider
            label="C"
            name="capacitance"
            def="Both capacitors equal."
            value={v.Cn}
            min={1}
            max={100}
            step={1}
            unit=" nF"
            onChange={(x) => set('Cn', x)}
          />
          <Slider
            label="K"
            name="amplifier gain"
            def="Non-inverting gain 1 + R_a/R_b; K = 3 gives infinite Q (oscillation)."
            value={v.K}
            min={1}
            max={2.95}
            step={0.01}
            unit=""
            onChange={(x) => set('K', x)}
          />
          <Note>
            An active filter replaces inductors with an op-amp. For the equal-RC design the corner is f₀ =
            1/2πRC and the quality factor Q = 1/(3−K): K = 1.586 gives Q = 0.707 (Butterworth, maximally
            flat); higher K gives a resonant peak; K → 3 oscillates. Beyond f₀ the roll-off is 40 dB/decade;
            cascade sections for sharper filters. Swap Rs and Cs and the same circuit becomes a high-pass.
          </Note>
        </>
      }
    />
  )
}
