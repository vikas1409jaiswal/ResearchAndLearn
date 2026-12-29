import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, plotBox, text } from '@shared/draw'

export default function L02Friction() {
  const [th, setTh] = useState(25),
    [mu, setMu] = useState(0.4),
    [P, setP] = useState(0)
  const W = 100,
    g0 = 9.81
  const t = (th * Math.PI) / 180
  const N = W * Math.cos(t),
    need = W * Math.sin(t) - P // friction (up-slope) needed to hold
  const fmax = mu * N,
    slips = Math.abs(need) > fmax
  const repose = (Math.atan(mu) * 180) / Math.PI
  const acc = slips ? ((W * Math.sin(t) - P - Math.sign(need) * 0.8 * mu * N) / W) * g0 : 0
  const draw = (g: CanvasRenderingContext2D, w: number, h: number, tm: number) => {
    const L = w * 0.4,
      bx = 40,
      by = h - 50,
      ex = bx + L * Math.cos(t),
      ey = by - L * Math.sin(t)
    g.fillStyle = '#1b2640'
    g.beginPath()
    g.moveTo(bx, by)
    g.lineTo(ex, ey)
    g.lineTo(ex, by)
    g.closePath()
    g.fill()
    g.strokeStyle = C.axis
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(bx, by)
    g.lineTo(ex, ey)
    g.stroke()
    let s = 0.5 * L
    if (slips) {
      const d = 0.5 * Math.abs(acc) * 4 * ((tm % 1.6) / 1.6) ** 2 * 18
      s = need > 0 ? Math.min(0.9 * L, 0.5 * L - d) : Math.min(0.9 * L, 0.5 * L + d)
      s = Math.max(0.1 * L, s)
    }
    // block drawn in incline frame
    g.save()
    g.translate(bx + s * Math.cos(t), by - s * Math.sin(t))
    g.rotate(-t)
    g.fillStyle = C.blue
    g.fillRect(-26, -40, 52, 40)
    const sc = 0.9
    arrow(g, 0, -20, 0, -20 - N * sc, C.green, 3)
    text(g, 'N', 6, -20 - N * sc, C.green, 12)
    arrow(g, 0, -20, -P * sc - 0.001, -20, C.yellow, 3)
    const f = Math.max(-fmax, Math.min(fmax, need))
    arrow(g, 0, 2, f * sc || 0.001, 2, C.red, 3)
    text(g, 'f', f * sc + 4, 18, C.red, 12)
    g.restore()
    // weight arrow in world frame
    const wx = bx + s * Math.cos(t),
      wy = by - s * Math.sin(t) - 20
    arrow(g, wx, wy, wx, wy + 60, C.orange, 3)
    text(g, 'W', wx + 6, wy + 62, C.orange, 12)
    text(g, slips ? 'SLIPPING' : 'HOLDS (static)', bx, 24, slips ? C.red : C.green, 16)
    // graph: required friction vs angle
    const xs: number[] = [],
      need_: number[] = [],
      up: number[] = [],
      lo: number[] = []
    for (let a = 0; a <= 60; a++) {
      const r = (a * Math.PI) / 180
      xs.push(a)
      need_.push(W * Math.sin(r) - P)
      up.push(mu * W * Math.cos(r))
      lo.push(-mu * W * Math.cos(r))
    }
    const { X, Y } = plotBox(
      g,
      { x: w * 0.58, y: 30, w: w * 0.38, h: h - 100 },
      [
        { x: xs, y: need_, color: C.orange, label: 'needed' },
        { x: xs, y: up, color: C.red, label: '±μN' },
        { x: xs, y: lo, color: C.red },
      ],
      { xr: [0, 60], yr: [-60, 100], xlabel: 'incline angle θ (°)', ylabel: 'friction (N)' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(th), Y(need), 6, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Friction on an incline — slip or hold?"
      sub="W = 100 N block; friction needed vs the limit μN"
      animate
      draw={draw}
      readout={`N=W\\cos\\theta=${N.toFixed(1)}\\text{ N}\\quad f_{need}=W\\sin\\theta-P=${need.toFixed(1)}\\text{ N}\\quad f_{max}=\\mu N=${fmax.toFixed(1)}\\text{ N}\\quad \\theta_{repose}=\\tan^{-1}\\mu=${repose.toFixed(1)}^\\circ`}
      controls={
        <>
          <Slider
            label="θ"
            value={th}
            min={0}
            max={60}
            step={1}
            unit="°"
            name="incline angle"
            def="Angle of the plane above the horizontal."
            onChange={setTh}
          />
          <Slider
            label="μ"
            value={mu}
            min={0.05}
            max={1}
            step={0.05}
            unit=""
            name="coefficient of static friction"
            def="Ratio of the maximum friction force to the normal force."
            onChange={setMu}
          />
          <Slider
            label="P"
            value={P}
            min={-50}
            max={80}
            step={5}
            unit=" N"
            name="applied force up the slope"
            def="Pushing force parallel to the incline; negative pushes down the slope."
            onChange={setP}
          />
          <Note>
            Without P the block holds exactly while tan θ ≤ μ — the <b>angle of repose</b>. The mass never
            matters: both W sin θ and μW cos θ scale with W. Friction is a <i>reaction</i>: it only takes the
            value needed, up to its limit.
          </Note>
        </>
      }
    />
  )
}
