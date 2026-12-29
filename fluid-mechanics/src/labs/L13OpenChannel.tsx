import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, plotBox, text } from '@shared/draw'

const g = 9.81
export default function L13OpenChannel() {
  const [q, setQ] = useState(2),
    [y1, setY1] = useState(0.3)
  const yc = ((q * q) / g) ** (1 / 3),
    E = (y: number) => y + (q * q) / (2 * g * y * y),
    Fr = (y: number) => q / (y * Math.sqrt(g * y))
  const Fr1 = Fr(y1),
    sup = Fr1 > 1
  const y2 = sup ? (y1 / 2) * (Math.sqrt(1 + 8 * Fr1 * Fr1) - 1) : y1,
    dE = sup ? (y2 - y1) ** 3 / (4 * y1 * y2) : 0
  const Lj = 6 * y2,
    ymax = Math.max(y2, y1, yc) * 1.5
  const draw = (gx: CanvasRenderingContext2D, W: number, H: number) => {
    gx.fillStyle = C.bg
    gx.fillRect(0, 0, W, H)
    const cx = 24,
      cw = W * 0.55,
      base = H * 0.62,
      sy = (H * 0.45) / Math.max(1.5, ymax),
      jx = 0.45 * cw,
      jw = Math.min(0.2 * cw, Lj * (cw / 14))
    const depth = (x: number) =>
      !sup
        ? y1
        : x < jx
          ? y1
          : x > jx + jw
            ? y2
            : y1 + (y2 - y1) * (0.5 - 0.5 * Math.cos(((x - jx) / jw) * Math.PI))
    gx.fillStyle = '#143a66'
    gx.beginPath()
    gx.moveTo(cx, base)
    for (let x = 0; x <= cw; x += 2) gx.lineTo(cx + x, base - depth(x) * sy)
    gx.lineTo(cx + cw, base)
    gx.closePath()
    gx.fill()
    gx.strokeStyle = C.cyan
    gx.lineWidth = 2
    gx.beginPath()
    for (let x = 0; x <= cw; x += 2) {
      const Y = base - depth(x) * sy + (sup && x > jx && x < jx + jw ? Math.sin(x * 0.9) * 3 : 0)
      x ? gx.lineTo(cx + x, Y) : gx.moveTo(cx + x, Y)
    }
    gx.stroke()
    gx.fillStyle = '#556'
    gx.fillRect(cx, base, cw, 8)
    gx.setLineDash([5, 4])
    gx.strokeStyle = C.yellow
    gx.beginPath()
    gx.moveTo(cx, base - yc * sy)
    gx.lineTo(cx + cw, base - yc * sy)
    gx.stroke()
    gx.setLineDash([])
    text(gx, `critical depth yc=${yc.toFixed(2)} m`, cx + cw - 150, base - yc * sy - 6, C.yellow, 11)
    const v1 = q / y1,
      v2 = q / y2
    arrow(
      gx,
      cx + 10,
      base - (y1 * sy) / 2,
      cx + 10 + Math.min(120, v1 * 20),
      base - (y1 * sy) / 2,
      C.green,
      2.5,
      9,
    )
    text(gx, `V₁=${v1.toFixed(2)} m/s`, cx + 12, base - y1 * sy - 8, C.green, 12)
    if (sup) {
      arrow(
        gx,
        cx + cw - 130,
        base - (y2 * sy) / 2,
        cx + cw - 130 + Math.min(120, v2 * 20),
        base - (y2 * sy) / 2,
        C.green,
        2.5,
        9,
      )
      text(gx, `V₂=${v2.toFixed(2)}`, cx + cw - 130, base - y2 * sy - 8, C.green, 12)
    }
    text(
      gx,
      sup
        ? `Fr₁ = ${Fr1.toFixed(2)} → supercritical: hydraulic jump forms`
        : `Fr₁ = ${Fr1.toFixed(2)} → subcritical: smooth flow, no jump`,
      cx,
      24,
      sup ? C.red : C.green,
      13,
    )
    if (sup)
      text(
        gx,
        `jump length ≈ 6y₂ = ${Lj.toFixed(2)} m, energy lost ${dE.toFixed(3)} m (${((dE / E(y1)) * 100).toFixed(0)}%)`,
        cx,
        44,
        C.text,
        12,
      )
    const ys = Array.from({ length: 120 }, (_, i) => 0.05 + (i * (ymax - 0.05)) / 119),
      bx = W * 0.64,
      bw = W * 0.33,
      bh = H - 110
    const { X, Y } = plotBox(
      gx,
      { x: bx, y: 34, w: bw, h: bh },
      [
        { x: ys.map(E), y: ys, color: C.blue },
        { x: ys.map((y) => y), y: ys, color: C.grid, dash: [4, 4] },
      ],
      {
        xlabel: 'specific energy E (m)',
        ylabel: 'depth y (m)',
        yr: [0, ymax],
        xr: [0, Math.max(...ys.map(E).filter((e) => e < ymax * 2.5))],
      },
    )
    gx.fillStyle = C.green
    gx.beginPath()
    gx.arc(X(E(y1)), Y(y1), 6, 0, 7)
    gx.fill()
    text(gx, '1', X(E(y1)) + 8, Y(y1), C.green, 12)
    if (sup) {
      gx.fillStyle = C.red
      gx.beginPath()
      gx.arc(X(E(y2)), Y(y2), 6, 0, 7)
      gx.fill()
      text(gx, '2', X(E(y2)) + 8, Y(y2), C.red, 12)
      gx.strokeStyle = C.orange
      gx.lineWidth = 2
      gx.beginPath()
      gx.moveTo(X(E(y1)), Y(y2))
      gx.lineTo(X(E(y2)), Y(y2))
      gx.stroke()
      text(gx, 'ΔE lost', X(E(y2)) - 50, Y(y2) - 8, C.orange, 11)
    }
  }
  return (
    <Lab2D
      title="Open-channel flow: specific energy and the hydraulic jump"
      sub="Fr = V/√(gy) · conjugate depths from momentum"
      draw={draw}
      readout={`q=${q.toFixed(1)}\\ \\text{m}^2/\\text{s},\\ y_c=(q^2/g)^{1/3}=${yc.toFixed(2)}\\ \\text{m},\\ Fr_1=${Fr1.toFixed(2)}${sup ? `\\qquad \\dfrac{y_2}{y_1}=\\tfrac12\\big(\\sqrt{1+8Fr_1^2}-1\\big)\\Rightarrow y_2=${y2.toFixed(2)}\\ \\text{m},\\ \\Delta E=\\dfrac{(y_2-y_1)^3}{4y_1y_2}=${dE.toFixed(3)}\\ \\text{m}` : ''}`}
      controls={
        <>
          <Slider
            label="q"
            name="discharge per unit width"
            def="Flow rate per metre of channel width (m²/s) = V·y."
            value={q}
            min={0.2}
            max={6}
            step={0.1}
            unit=" m²/s"
            onChange={setQ}
          />
          <Slider
            label="y_1"
            name="upstream depth"
            def="Depth of the incoming flow. Below the critical depth the flow is fast and shallow (supercritical, Fr>1); above it, slow and deep."
            value={y1}
            min={0.05}
            max={2.5}
            step={0.01}
            unit=" m"
            onChange={setY1}
          />
          <Note>
            The E–y curve has two depths for the same energy (alternate depths); the minimum is at y
            <sub>c</sub> where Fr = 1. For y<sub>1</sub> &lt; y<sub>c</sub> the flow is supercritical and can
            jump to the conjugate depth y<sub>2</sub>. Energy is <b>lost</b> in the jump (turbulent
            dissipation), momentum is conserved — that is how y<sub>2</sub> is found.
          </Note>
        </>
      }
    />
  )
}
