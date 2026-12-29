import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { ROUTH_EPS, roots, routh } from '@shared/numeric'
import { verdict, type Verdict } from '../lib/stability'
import { C, text } from '@shared/draw'

/** An entry of the array in the limit ε → 0. */
const entry = (v: number) =>
  v === ROUTH_EPS ? 'ε' : Math.abs(v) > 1e6 ? (v > 0 ? '+∞' : '−∞') : Math.abs(v) < 1e-9 ? '0' : v.toFixed(2)

const VERDICTS: Record<Verdict, [text: string, color: string]> = {
  stable: ['✔ all poles in the left half-plane — stable', C.green],
  marginal: ['⚠ marginally stable (simple poles on the imaginary axis)', C.yellow],
  repeated: ['✘ unstable — repeated poles on the imaginary axis', C.red],
  unstable: ['✘ unstable — poles in the right half-plane', C.red],
}

export default function L05Routh() {
  const [a3, setA3] = useState(6),
    [a2, setA2] = useState(11),
    [a1, setA1] = useState(6),
    [a0, setA0] = useState(6)
  const p = [1, a3, a2, a1, a0]
  const { rows, changes } = routh(p),
    r = roots(p)
  const [message, color] = VERDICTS[verdict(p)]
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    text(g, 'Routh array', 30, 30, C.text, 13)
    const labels = ['s⁴', 's³', 's²', 's¹', 's⁰']
    rows.forEach((row, i) => {
      text(g, labels[i], 40, 66 + i * 34, C.axis, 15, 'right')
      row
        .slice(0, 3)
        .forEach((v, j) =>
          text(g, entry(v), 70 + j * 80, 66 + i * 34, j === 0 ? (v > 0 ? C.green : C.red) : C.text, 15),
        )
      if (i < rows.length) {
        g.strokeStyle = '#26324a'
        g.beginPath()
        g.moveTo(52, 50 + i * 34 + 22)
        g.lineTo(52, 50 + i * 34 + 22)
        g.stroke()
      }
    })
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(52, 46)
    g.lineTo(52, 66 + 4 * 34 + 8)
    g.stroke()
    text(g, `sign changes in first column: ${changes}`, 30, 66 + 5 * 34 + 10, changes ? C.red : C.green, 14)
    text(g, message, 30, 66 + 5 * 34 + 36, color, 15)
    // pole map
    const cx = W - 190,
      cy = H / 2,
      sc = 24
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(cx - 150, cy)
    g.lineTo(cx + 120, cy)
    g.moveTo(cx, cy - 140)
    g.lineTo(cx, cy + 140)
    g.stroke()
    g.fillStyle = 'rgba(255,85,96,.07)'
    g.fillRect(cx, cy - 140, 120, 280)
    r.forEach(([re, im]) => {
      const px = cx + Math.max(-6.2, Math.min(4.8, re)) * sc,
        py = cy - Math.max(-5.6, Math.min(5.6, im)) * sc
      g.strokeStyle = re > 1e-9 ? C.red : C.green
      g.lineWidth = 2.5
      g.beginPath()
      g.moveTo(px - 6, py - 6)
      g.lineTo(px + 6, py + 6)
      g.moveTo(px - 6, py + 6)
      g.lineTo(px + 6, py - 6)
      g.stroke()
    })
    text(g, 'actual roots (for checking)', cx - 60, 24, C.axis, 11)
  }
  return (
    <Lab2D
      title="Routh–Hurwitz stability test"
      sub="s⁴ + a₃s³ + a₂s² + a₁s + a₀ = 0"
      draw={draw}
      readout={`s^4+${a3}s^3+${a2}s^2+${a1}s+${a0}=0\\qquad \\text{RHP poles}=\\text{sign changes}=${changes}`}
      controls={
        <>
          <Slider
            label="a_3"
            value={a3}
            min={-5}
            max={15}
            step={0.5}
            unit=""
            name="coefficient of s³"
            def="All coefficients must be positive for stability (necessary condition)."
            onChange={setA3}
          />
          <Slider
            label="a_2"
            value={a2}
            min={-5}
            max={25}
            step={0.5}
            unit=""
            name="coefficient of s²"
            def="Coefficient of s²."
            onChange={setA2}
          />
          <Slider
            label="a_1"
            value={a1}
            min={-5}
            max={25}
            step={0.5}
            unit=""
            name="coefficient of s"
            def="Coefficient of s."
            onChange={setA1}
          />
          <Slider
            label="a_0"
            value={a0}
            min={-5}
            max={25}
            step={0.5}
            unit=""
            name="constant term"
            def="Constant term; often the loop gain K."
            onChange={setA0}
          />
          <Note>
            Each sign change in the first column = one right-half-plane root. Try a₀ ≈ 20 with the defaults:
            the s¹ entry turns negative and two poles cross into the RHP. A zero in the first column is
            replaced by a small positive ε; a whole row of zeros means roots placed symmetrically about the
            origin, for example on the imaginary axis, and is replaced by the derivative of the polynomial
            above it.
          </Note>
        </>
      }
    />
  )
}
