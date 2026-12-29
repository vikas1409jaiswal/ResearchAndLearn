import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, text } from '@shared/draw'

const g0 = 9.81,
  rho = 1000
export default function L02Hydrostatics() {
  const [d, setD] = useState(1) // depth of top edge
  const [L, setL] = useState(4) // gate length along slope
  const [th, setTh] = useState(90) // gate angle from horizontal
  const [b, setB] = useState(2) // width
  const s = Math.sin((th * Math.PI) / 180)
  const hc = d + (L / 2) * s,
    A = b * L,
    F = rho * g0 * hc * A
  const ybar = hc / s,
    I = (b * L ** 3) / 12,
    ycp = ybar + I / (A * ybar) // along the slope from the free surface
  const hcp = ycp * s
  const draw = (gx: CanvasRenderingContext2D, W: number, H: number) => {
    const sc = Math.min((H - 120) / (d + L + 1), (W - 260) / (L + 2)),
      x0 = 150,
      y0 = 60 // surface at y0
    const th_ = (th * Math.PI) / 180
    // water region to the left of the gate
    const ax = x0,
      ay = y0 + d * sc // top of gate
    const bx = ax + L * Math.cos(th_) * sc,
      by = ay + L * Math.sin(th_) * sc
    gx.fillStyle = '#1d4e89'
    gx.beginPath()
    gx.moveTo(x0 - 120, y0)
    gx.lineTo(x0 - 120, Math.max(by, ay) + 20)
    gx.lineTo(bx, Math.max(by, ay) + 20)
    gx.lineTo(bx, by)
    gx.lineTo(ax, ay)
    gx.lineTo(ax, y0)
    gx.closePath()
    gx.fill()
    gx.fillStyle = '#26324a'
    gx.fillRect(x0 - 120, y0 - 4, 118, 4)
    gx.strokeStyle = C.cyan
    gx.lineWidth = 2
    gx.beginPath()
    gx.moveTo(x0 - 120, y0)
    gx.lineTo(x0 + 8, y0)
    gx.stroke()
    text(gx, 'free surface', x0 - 116, y0 - 8, C.cyan)
    gx.strokeStyle = '#e8c36a'
    gx.lineWidth = 7
    gx.beginPath()
    gx.moveTo(ax, ay)
    gx.lineTo(bx, by)
    gx.stroke()
    // pressure distribution (triangle in depth) drawn along the gate normal side
    const n = 12
    for (let i = 0; i <= n; i++) {
      const f = i / n,
        px = ax + f * (bx - ax),
        py = ay + f * (by - ay),
        depth = d + f * L * s,
        len = ((rho * g0 * depth) / (rho * g0 * (d + L))) * 90
      arrow(gx, px - len, py, px - 4, py, C.green, 1.5, 5)
    }
    // centroid and centre of pressure
    const along = (a: number): [number, number] => [
      ax + (a - d / s) * Math.cos(th_) * sc,
      y0 + (d + (a - d / s) * s) * sc,
    ]
    const cg = along(ybar),
      cp = along(ycp)
    gx.fillStyle = C.orange
    gx.beginPath()
    gx.arc(cg[0], cg[1], 5, 0, 7)
    gx.fill()
    text(gx, 'centroid', cg[0] + 10, cg[1] - 6, C.orange)
    gx.fillStyle = C.red
    gx.beginPath()
    gx.arc(cp[0], cp[1], 6, 0, 7)
    gx.fill()
    text(gx, 'centre of pressure', cp[0] + 10, cp[1] + 14, C.red)
    arrow(gx, cp[0] - 70, cp[1], cp[0] - 6, cp[1], C.red, 3)
    text(gx, `h_c = ${hc.toFixed(2)} m`, W - 24, 30, C.text, 13, 'right')
    text(
      gx,
      `centre of pressure is ${(ycp - ybar).toFixed(2)} m below the centroid (along the gate)`,
      W - 24,
      52,
      C.red,
      13,
      'right',
    )
  }
  return (
    <Lab2D
      title="Hydrostatic force on a submerged gate"
      sub="rectangular gate, one side wetted"
      draw={draw}
      readout={`F=\\rho g h_c A=${(F / 1000).toFixed(1)}\\ \\text{kN}\\qquad y_{cp}=\\bar y+\\dfrac{I_{xx}}{A\\bar y}=${ycp.toFixed(2)}\\ \\text{m},\\ \\ h_{cp}=${hcp.toFixed(2)}\\ \\text{m}`}
      controls={
        <>
          <Slider
            label="d"
            value={d}
            min={0}
            max={6}
            step={0.1}
            unit=" m"
            name="top-edge depth"
            def="Depth of the upper edge of the gate below the free surface."
            onChange={setD}
          />
          <Slider
            label="L"
            value={L}
            min={1}
            max={6}
            step={0.1}
            unit=" m"
            name="gate length"
            def="Length of the gate measured along its slope."
            onChange={setL}
          />
          <Slider
            label="\theta"
            value={th}
            min={20}
            max={90}
            unit="°"
            name="gate angle"
            def="Angle of the gate from the horizontal; 90° is a vertical wall."
            onChange={setTh}
          />
          <Slider
            label="b"
            value={b}
            min={0.5}
            max={6}
            step={0.1}
            unit=" m"
            name="gate width"
            def="Width of the gate perpendicular to the page."
            onChange={setB}
          />
          <Note>
            Pressure grows linearly with depth, so the resultant acts <i>below</i> the centroid. It moves
            toward the centroid as the gate sinks deeper (try d = 6 m).
          </Note>
        </>
      }
    />
  )
}
