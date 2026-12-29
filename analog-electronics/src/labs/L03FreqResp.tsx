import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

/** Midband gain with low-frequency (coupling cap) and high-frequency (Miller / load cap) poles. */
export default function L03FreqResp() {
  const [Am, setA] = useState(40),
    [fL, setFL] = useState(100),
    [fH, setFH] = useState(100000),
    [f2, setF2] = useState(5)
  const fH2 = fH * f2
  const fs: number[] = [],
    mag: number[] = []
  for (let i = 0; i <= 300; i++) {
    const f = 10 ** (0 + (i / 300) * 8)
    const hp = f / fL / Math.sqrt(1 + (f / fL) ** 2),
      lp = 1 / Math.sqrt(1 + (f / fH) ** 2) / Math.sqrt(1 + (f / fH2) ** 2)
    fs.push(f)
    mag.push(20 * Math.log10(Am * hp * lp))
  }
  const peak = Math.max(...mag),
    idx = (cmp: (m: number) => boolean, from: number, step: number) => {
      for (let i = from; i >= 0 && i < mag.length; i += step) if (cmp(mag[i])) return fs[i]
      return NaN
    }
  const mid = mag.indexOf(peak),
    lo = idx((m) => m < peak - 3, mid, -1),
    hi = idx((m) => m < peak - 3, mid, 1)
  const bw = hi - lo,
    gbw = Am * fH
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: W - 90, h: H - 80 },
      [
        { x: fs, y: mag, color: C.blue },
        { x: [1, 1e8], y: [peak - 3, peak - 3], color: C.axis, dash: [4, 4] },
      ],
      { logx: true, xr: [1, 1e8], yr: [-20, 60], xlabel: 'frequency (Hz)', ylabel: 'gain (dB)' },
    )
    g.fillStyle = 'rgba(61,220,132,.12)'
    if (!Number.isNaN(lo) && !Number.isNaN(hi)) g.fillRect(X(lo), Y(60), X(hi) - X(lo), Y(-20) - Y(60))
    text(g, `bandwidth ${(bw / 1000).toFixed(1)} kHz`, W / 2, 50, C.green, 14, 'center')
    text(g, 'low-f roll-off: coupling / bypass capacitors', X(3), Y(-8), C.axis, 11)
    text(g, 'high-f roll-off: transistor & stray capacitance', X(3e5), Y(-8), C.axis, 11)
  }
  return (
    <Lab2D
      title="Amplifier frequency response"
      sub="high-pass (coupling capacitors) × low-pass (device capacitances)"
      draw={draw}
      readout={`A_{mid}=${Am}\\ (${(20 * Math.log10(Am)).toFixed(0)}\\ \\text{dB})\\quad f_L=${fL}\\ \\text{Hz}\\quad f_H=${(fH / 1000).toFixed(0)}\\ \\text{kHz}\\quad BW\\approx${(bw / 1000).toFixed(1)}\\ \\text{kHz}\\quad GBW\\approx${(gbw / 1e6).toFixed(1)}\\ \\text{MHz}`}
      controls={
        <>
          <Slider
            label="A_{mid}"
            value={Am}
            min={2}
            max={300}
            step={2}
            unit=""
            name="midband gain"
            def="Gain in the flat region between the two corner frequencies."
            onChange={setA}
          />
          <Slider
            label="f_L"
            value={fL}
            min={5}
            max={2000}
            step={5}
            unit=" Hz"
            name="lower cutoff"
            def="Set by coupling and bypass capacitors with the resistances they see."
            onChange={setFL}
          />
          <Slider
            label="f_H"
            value={fH}
            min={10000}
            max={5000000}
            step={10000}
            unit=" Hz"
            name="upper cutoff"
            def="Set by transistor junction/Miller capacitance and the source resistance."
            onChange={setFH}
          />
          <Slider
            label="f_{p2}/f_H"
            value={f2}
            min={1}
            max={20}
            step={0.5}
            unit="×"
            name="second pole ratio"
            def="Location of the next high-frequency pole relative to fH. Close poles sharpen the roll-off."
            onChange={setF2}
          />
          <Note>
            For a single dominant pole the gain–bandwidth product A·fH is constant: more gain means less
            bandwidth. Feedback trades gain for bandwidth along that line.
          </Note>
        </>
      }
    />
  )
}
