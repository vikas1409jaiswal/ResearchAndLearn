import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export function stepResp(zeta: number, wn: number, t: number): number {
  if (zeta < 0.999) {
    const wd = wn * Math.sqrt(1 - zeta * zeta),
      s = zeta * wn
    return 1 - Math.exp(-s * t) * (Math.cos(wd * t) + (s / wd) * Math.sin(wd * t))
  }
  if (zeta > 1.001) {
    const r = wn * Math.sqrt(zeta * zeta - 1),
      s1 = -zeta * wn + r,
      s2 = -zeta * wn - r
    return 1 - (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s2 - s1)
  }
  return 1 - (1 + wn * t) * Math.exp(-wn * t)
}
export default function L01SecondOrder() {
  const [zeta, setZ] = useState(0.4)
  const [wn, setW] = useState(4)
  const tEnd = Math.min(30, Math.max(3, 6 / (Math.min(zeta, 1) * wn)))
  const N = 600,
    ts: number[] = [],
    ys: number[] = []
  for (let i = 0; i <= N; i++) {
    const t = (tEnd * i) / N
    ts.push(t)
    ys.push(stepResp(zeta, wn, t))
  }
  const idx = (f: (y: number) => boolean) => ys.findIndex(f)
  const t10 = ts[idx((y) => y >= 0.1)],
    t90 = ts[idx((y) => y >= 0.9)],
    tr = t90 - t10
  const peak = Math.max(...ys),
    tp = ts[ys.indexOf(peak)],
    Mp = Math.max(0, (peak - 1) * 100)
  let ts2 = tEnd
  for (let i = N; i >= 0; i--)
    if (Math.abs(ys[i] - 1) > 0.02) {
      ts2 = ts[Math.min(N, i + 1)]
      break
    }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const pw = W - 250
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: pw, h: H - 80 },
      [
        { x: ts, y: ys, color: C.blue },
        { x: [0, tEnd], y: [1, 1], color: C.axis, dash: [4, 4] },
      ],
      { xlabel: 'time (s)', yr: [0, Math.max(1.2, peak + 0.1)] },
    )
    g.fillStyle = '#3ddc8420'
    g.fillRect(X(0), Y(1.02), X(tEnd) - X(0), Y(0.98) - Y(1.02))
    g.strokeStyle = C.orange
    g.setLineDash([3, 3])
    ;[t10, t90].forEach((t) => {
      g.beginPath()
      g.moveTo(X(t), Y(0))
      g.lineTo(X(t), Y(1))
      g.stroke()
    })
    g.setLineDash([])
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(tp), Y(peak), 5, 0, 7)
    g.fill()
    text(g, `Mp ${Mp.toFixed(1)}%`, X(tp) + 8, Y(peak) - 6, C.red, 12)
    g.strokeStyle = C.green
    g.beginPath()
    g.moveTo(X(ts2), Y(0))
    g.lineTo(X(ts2), Y(1.2))
    g.stroke()
    text(g, `ts ${ts2.toFixed(2)}s`, X(ts2) + 4, Y(0.12), C.green, 12)
    // s-plane
    const cx = 60 + pw + 95,
      cy = H / 2 - 10,
      sc = 70 / Math.max(wn, 1)
    text(g, 's-plane', cx, 30, C.text, 12, 'center')
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(cx - 90, cy)
    g.lineTo(cx + 90, cy)
    g.moveTo(cx, cy - 95)
    g.lineTo(cx, cy + 95)
    g.stroke()
    g.strokeStyle = '#ffffff33'
    g.beginPath()
    g.arc(cx, cy, wn * sc, Math.PI / 2, Math.PI * 1.5)
    g.stroke()
    const poles: [number, number][] =
      zeta < 1
        ? [
            [-zeta * wn, wn * Math.sqrt(1 - zeta * zeta)],
            [-zeta * wn, -wn * Math.sqrt(1 - zeta * zeta)],
          ]
        : [
            [-zeta * wn + wn * Math.sqrt(zeta * zeta - 1), 0],
            [-zeta * wn - wn * Math.sqrt(zeta * zeta - 1), 0],
          ]
    poles.forEach(([re, im]) => {
      const px = cx + re * sc,
        py = cy - im * sc
      g.strokeStyle = C.red
      g.lineWidth = 2.5
      g.beginPath()
      g.moveTo(px - 6, py - 6)
      g.lineTo(px + 6, py + 6)
      g.moveTo(px - 6, py + 6)
      g.lineTo(px + 6, py - 6)
      g.stroke()
    })
    if (zeta < 1) {
      const a = Math.acos(zeta)
      g.strokeStyle = C.yellow
      g.setLineDash([4, 3])
      g.beginPath()
      g.moveTo(cx, cy)
      g.lineTo(cx - 90 * Math.cos(a), cy - 90 * Math.sin(a))
      g.stroke()
      g.setLineDash([])
      text(g, `θ=${((a * 180) / Math.PI).toFixed(0)}° (cos θ=ζ)`, cx - 84, cy + 105, C.yellow, 11)
    }
  }
  return (
    <Lab2D
      title="Second-order system — time-domain specifications"
      sub="G(s) = ωₙ² / (s² + 2ζωₙ s + ωₙ²)"
      draw={draw}
      readout={`M_p=e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}=${Mp.toFixed(1)}\\%\\quad t_p=\\dfrac{\\pi}{\\omega_d}=${zeta < 1 ? (Math.PI / (wn * Math.sqrt(1 - zeta * zeta))).toFixed(2) : '\\infty'}\\ \\text{s}\\quad t_r=${tr.toFixed(2)}\\ \\text{s}\\quad t_s\\approx\\dfrac{4}{\\zeta\\omega_n}=${(4 / (zeta * wn)).toFixed(2)}\\ \\text{s}`}
      controls={
        <>
          <Slider
            label="\zeta"
            value={zeta}
            min={0.05}
            max={2}
            step={0.05}
            unit=""
            name="damping ratio"
            def="ζ < 1: oscillatory with overshoot; ζ = 1: critical; ζ > 1: slow, no overshoot."
            onChange={setZ}
          />
          <Slider
            label="\omega_n"
            value={wn}
            min={1}
            max={12}
            step={0.5}
            unit=" rad/s"
            name="natural frequency"
            def="Speed of the response: raising ωₙ shrinks rise and settling times without changing the overshoot."
            onChange={setW}
          />
          <Note>
            Overshoot depends only on ζ (the angle of the poles from the negative real axis); speed depends on
            ωₙ (the distance from the origin). Design by moving the poles: left = faster, closer to the real
            axis = less overshoot.
          </Note>
        </>
      }
    />
  )
}
