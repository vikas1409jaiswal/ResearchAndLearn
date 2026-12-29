import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

export default function L01AM() {
  const [mu, setMu] = useState(0.7),
    [fc, setFc] = useState(20),
    [fm, setFm] = useState(2)
  const N = 1200,
    ts: number[] = [],
    s: number[] = [],
    up: number[] = [],
    lo: number[] = [],
    m: number[] = []
  for (let i = 0; i < N; i++) {
    const t = i / N
    ts.push(t)
    const mm = Math.cos(2 * Math.PI * fm * t)
    m.push(mm)
    const env = 1 + mu * mm
    s.push(env * Math.cos(2 * Math.PI * fc * t))
    up.push(env)
    lo.push(-env)
  }
  const over = mu > 1
  const eff = ((mu * mu) / (2 + mu * mu)) * 100
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const ph = (h - 140) / 2
    plotBox(
      g,
      { x: 70, y: 24, w: w - 110, h: ph },
      [
        { x: ts, y: s, color: C.orange, label: 'AM wave' },
        { x: ts, y: up, color: C.green, dash: [4, 4], label: 'envelope' },
        { x: ts, y: lo, color: C.green, dash: [4, 4] },
      ],
      { xr: [0, 1], yr: [-2.2, 2.2], xlabel: 't (message periods = fm)' },
    )
    // spectrum
    const f0 = fc,
      bars: [number, number][] = [
        [f0, 1],
        [f0 - fm, mu / 2],
        [f0 + fm, mu / 2],
      ]
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 24 + ph + 50, w: w - 110, h: ph },
      [{ x: [0, fc + 6 * fm + 5], y: [0, 0], color: C.axis, label: 'spectrum (amplitude)' }],
      {
        xr: [Math.max(0, fc - 6 * fm - 5), fc + 6 * fm + 5],
        yr: [0, 1.2],
        xlabel: 'frequency (Hz, relative)',
      },
    )
    bars.forEach(([x, a]) => {
      g.fillStyle = x === f0 ? C.orange : C.cyan
      g.fillRect(X(x) - 3, Y(a), 6, Y(0) - Y(a))
    })
  }
  return (
    <Lab2D
      title="Amplitude modulation (AM)"
      sub="s(t) = Ac[1 + μ cos(2π fm t)] cos(2π fc t) — carrier plus two sidebands"
      draw={draw}
      readout={`\\mu=\\frac{A_m}{A_c}=${mu.toFixed(2)}\\quad BW=2f_m=${2 * fm}\\quad \\eta=\\frac{P_{sb}}{P_t}=\\frac{\\mu^2}{2+\\mu^2}=${eff.toFixed(1)}\\%\\quad ${over ? '\\text{OVER-MODULATED: envelope distorts}' : '\\text{envelope detector works}'}`}
      controls={
        <>
          <Slider
            label="μ"
            value={mu}
            min={0.1}
            max={1.5}
            step={0.05}
            unit=""
            name="modulation index"
            def="Message amplitude ÷ carrier amplitude. Above 1 the envelope crosses zero and distorts."
            onChange={setMu}
          />
          <Slider
            label="f_c"
            value={fc}
            min={10}
            max={50}
            step={1}
            unit=" Hz"
            name="carrier frequency"
            def="High-frequency carrier (scaled down for display)."
            onChange={setFc}
          />
          <Slider
            label="f_m"
            value={fm}
            min={1}
            max={5}
            step={1}
            unit=" Hz"
            name="message frequency"
            def="Frequency of the message tone."
            onChange={setFm}
          />
          <Note>
            The envelope follows the message while μ ≤ 1. Two sidebands each carry μ/2 of the carrier
            amplitude and all the information; the carrier carries none yet wastes most of the power — at μ =
            1 only 33 % of the power is in the sidebands. DSB-SC and SSB remove that waste.
          </Note>
        </>
      }
    />
  )
}
