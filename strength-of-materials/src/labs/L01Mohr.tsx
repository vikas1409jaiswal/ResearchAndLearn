import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

export default function L01Mohr() {
  const [sx, setSx] = useState(80),
    [sy, setSy] = useState(-20),
    [txy, setT] = useState(40),
    [th, setTh] = useState(25)
  const avg = (sx + sy) / 2,
    R = Math.hypot((sx - sy) / 2, txy)
  const s1 = avg + R,
    s2 = avg - R,
    tp = (Math.atan2(txy, (sx - sy) / 2) * 90) / Math.PI
  const a = (th * Math.PI) / 180
  const sn = avg + ((sx - sy) / 2) * Math.cos(2 * a) + txy * Math.sin(2 * a),
    tn = -((sx - sy) / 2) * Math.sin(2 * a) + txy * Math.cos(2 * a)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const cx = W * 0.42,
      cy = H / 2,
      sc = Math.min(W * 0.34, H * 0.4) / Math.max(R, 60)
    const X = (s: number) => cx + (s - avg) * sc,
      Y = (t: number) => cy - t * sc
    g.strokeStyle = C.axis
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(20, cy)
    g.lineTo(W * 0.8, cy)
    g.moveTo(X(0), 20)
    g.lineTo(X(0), H - 20)
    g.stroke()
    text(g, 'σ', W * 0.8, cy - 6, C.axis, 13)
    text(g, 'τ (cw +)', X(0) + 6, 30, C.axis, 12)
    g.strokeStyle = C.blue
    g.lineWidth = 2.5
    g.beginPath()
    g.arc(X(avg), cy, R * sc, 0, 7)
    g.stroke()
    const pt = (s: number, t: number, col: string, lab: string) => {
      g.fillStyle = col
      g.beginPath()
      g.arc(X(s), Y(-t), 5, 0, 7)
      g.fill()
      text(g, lab, X(s) + 8, Y(-t) - 6, col, 12)
    }
    g.strokeStyle = C.orange
    g.setLineDash([4, 3])
    g.beginPath()
    g.moveTo(X(sx), Y(-txy))
    g.lineTo(X(sy), Y(txy))
    g.stroke()
    g.setLineDash([])
    g.strokeStyle = C.green
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(X(avg), cy)
    g.lineTo(X(sn), Y(-tn))
    g.stroke()
    pt(sx, txy, C.orange, 'X')
    pt(sy, -txy, C.orange, 'Y')
    pt(s1, 0, C.red, `σ₁ ${s1.toFixed(0)}`)
    pt(s2, 0, C.red, `σ₂ ${s2.toFixed(0)}`)
    pt(sn, tn, C.green, 'plane θ')
    pt(avg, R, C.yellow, `τmax ${R.toFixed(0)}`)
    const ex = W - 130,
      ey = H / 2,
      s = 46
    g.save()
    g.translate(ex, ey)
    g.rotate(-a)
    g.strokeStyle = C.text
    g.lineWidth = 2
    g.strokeRect(-s / 2, -s / 2, s, s)
    g.strokeStyle = C.green
    g.beginPath()
    g.moveTo(s / 2, 0)
    g.lineTo(s / 2 + 36, 0)
    g.stroke()
    g.restore()
    text(g, 'element rotated by θ', ex, ey + 62, C.axis, 11, 'center')
  }
  return (
    <Lab2D
      title="Mohr's circle — plane stress"
      sub="rotate the element and read σ, τ on the circle (angle on circle = 2θ)"
      draw={draw}
      readout={`\\sigma_{1,2}=${s1.toFixed(1)},\\ ${s2.toFixed(1)}\\quad \\tau_{max}=R=${R.toFixed(1)}\\quad \\theta_p=${tp.toFixed(1)}^\\circ\\quad \\sigma_\\theta=${sn.toFixed(1)},\\ \\tau_\\theta=${tn.toFixed(1)}`}
      controls={
        <>
          <Slider
            label="\sigma_x"
            value={sx}
            min={-100}
            max={100}
            step={5}
            unit=" MPa"
            name="normal stress x"
            def="Direct stress on the x-face (tension +)."
            onChange={setSx}
          />
          <Slider
            label="\sigma_y"
            value={sy}
            min={-100}
            max={100}
            step={5}
            unit=" MPa"
            name="normal stress y"
            def="Direct stress on the y-face."
            onChange={setSy}
          />
          <Slider
            label="\tau_{xy}"
            value={txy}
            min={-80}
            max={80}
            step={5}
            unit=" MPa"
            name="shear stress"
            def="Shear stress on the x-face."
            onChange={setT}
          />
          <Slider
            label="\theta"
            value={th}
            min={0}
            max={180}
            step={1}
            unit="°"
            name="plane angle"
            def="Physical rotation of the plane; the radius on the circle rotates by 2θ."
            onChange={setTh}
          />
          <Note>
            Principal planes: the circle crosses the σ axis (τ = 0). Maximum shear is the radius, on planes
            45° from the principal ones. Drag θ and watch the green point sweep twice as fast around the
            circle.
          </Note>
        </>
      }
    />
  )
}
