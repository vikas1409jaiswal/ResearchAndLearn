import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

type Mode = '16' | '8'
export default function L03Timer() {
  const [fosc, setFosc] = useState(12),
    [mode, setMode] = useState<Mode>('16'),
    [lf, setLf] = useState(3) // log10 of target output frequency
  const fout = 10 ** lf,
    bits = mode === '16' ? 16 : 8,
    full = 2 ** bits
  const fm = (fosc * 1e6) / 12 // machine-cycle rate (8051: 12 clocks per cycle)
  const counts = Math.round(fm / (2 * fout)) // timer counts per half period
  const ok = counts >= 1 && counts <= full
  const reload = full - counts,
    real = fm / (2 * Math.max(1, counts)),
    err = ((real - fout) / fout) * 100
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    if (!ok) {
      text(
        g,
        counts > full
          ? 'Half period needs more counts than the timer holds — lower the target frequency, use a 16-bit timer, or a slower crystal.'
          : 'Target frequency too high for this clock.',
        40,
        h / 2,
        C.red,
        14,
      )
      return
    }
    const n = 60 * 3,
      xs: number[] = [],
      cnt: number[] = [],
      pin: number[] = []
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * 3 * counts
      xs.push((t / fm) * 1e3)
      const ph = t % counts
      cnt.push(reload + ph)
      pin.push(Math.floor(t / counts) % 2 ? 1 : 0)
    }
    const ph = (h - 130) / 2
    plotBox(
      g,
      { x: 70, y: 24, w: w - 110, h: ph },
      [
        { x: xs, y: cnt, color: C.cyan, label: 'timer count (TH:TL)' },
        {
          x: [xs[0], xs[xs.length - 1]],
          y: [full, full],
          color: C.red,
          dash: [4, 4],
          label: `overflow at ${full}`,
        },
      ],
      { xr: [0, xs[xs.length - 1]], yr: [reload - counts * 0.15, full + counts * 0.15], ylabel: 'count' },
    )
    plotBox(
      g,
      { x: 70, y: 24 + ph + 46, w: w - 110, h: ph },
      [{ x: xs, y: pin, color: C.green, label: 'output pin (toggles on overflow)' }],
      { xr: [0, xs[xs.length - 1]], yr: [-0.2, 1.3], xlabel: 'time (ms)' },
    )
  }
  const fmtF = (f: number) => (f >= 1e3 ? `${(f / 1e3).toFixed(2)} kHz` : `${f.toFixed(1)} Hz`)
  return (
    <Lab2D
      title="Timer/counter — generating a square wave"
      sub="8051-style timer: counts machine cycles (clock ÷ 12) up to overflow, then reloads"
      draw={draw}
      readout={
        ok
          ? `N=\\frac{f_{osc}/12}{2f_{out}}=${counts}\\ \\text{counts}\\quad \\text{reload}=2^{${bits}}-N=${reload}\\ (\\text{0x}${reload.toString(16).toUpperCase()})\\quad f_{real}=${fmtF(real)}\\ (${err >= 0 ? '+' : ''}${err.toFixed(2)}\\%)`
          : '\\text{target out of range for this timer}'
      }
      controls={
        <>
          <Choice
            label="Timer mode"
            value={mode}
            options={[
              ['16', 'Mode 1: 16-bit timer'],
              ['8', 'Mode 2: 8-bit auto-reload'],
            ]}
            onChange={setMode}
          />
          <Slider
            label="f_{osc}"
            value={fosc}
            min={4}
            max={24}
            step={1}
            unit=" MHz"
            name="crystal frequency"
            def="Clock frequency; one machine cycle takes 12 clock periods."
            onChange={setFosc}
          />
          <Slider
            label="\log f_{out}"
            value={lf}
            min={0.5}
            max={5}
            step={0.1}
            unit=""
            name="log10 of the target output frequency (Hz)"
            def="2 = 100 Hz, 3 = 1 kHz, 4 = 10 kHz."
            onChange={setLf}
          />
          <Note>
            The pin toggles once per overflow, so the output period is two timer periods. The timer counts N =
            2ⁿ − reload cycles per overflow. Reload value = 2ⁿ − N, which is why you write the{' '}
            <i>complement</i> into TH/TL. High target frequencies run out of resolution: the rounding error
            grows.
          </Note>
        </>
      }
    />
  )
}
