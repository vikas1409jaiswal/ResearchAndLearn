import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

/** Car on a circular path with constant tangential acceleration: normal–tangential components. */
export default function L11Curvilinear() {
  const [v, set] = useVals({ R: 100, v0: 15, at: 2 })
  const Tend = 8
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, tm: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const t = tm % Tend,
      sp = v.v0 + v.at * t,
      s = v.v0 * t + 0.5 * v.at * t * t,
      phi = s / v.R
    const R = Math.min(W * 0.28, H * 0.38),
      cx = W * 0.32,
      cy = H / 2
    g.strokeStyle = C.axis
    g.lineWidth = 2
    g.beginPath()
    g.arc(cx, cy, R, 0, 7)
    g.stroke()
    const px = cx + R * Math.cos(phi),
      py = cy + R * Math.sin(phi)
    const tx = -Math.sin(phi),
      ty = Math.cos(phi),
      nx = -Math.cos(phi),
      ny = -Math.sin(phi)
    const an = (sp * sp) / v.R,
      k = 7
    g.fillStyle = C.blue
    g.beginPath()
    g.arc(px, py, 8, 0, 7)
    g.fill()
    arrow(g, px, py, px + tx * sp * 3.2, py + ty * sp * 3.2, C.green, 3, 9)
    text(g, 'v (tangent)', px + tx * sp * 3.2 + 6, py + ty * sp * 3.2, C.green, 11)
    arrow(g, px, py, px + tx * v.at * k * 3, py + ty * v.at * k * 3, C.orange, 2, 8)
    arrow(g, px, py, px + nx * an * k * 3, py + ny * an * k * 3, C.red, 2, 8)
    const atot = Math.hypot(an, v.at)
    arrow(g, px, py, px + (tx * v.at + nx * an) * k * 3, py + (ty * v.at + ny * an) * k * 3, C.yellow, 3, 9)
    text(g, 'a_n', px + nx * an * k * 3 + 4, py + ny * an * k * 3, C.red, 12)
    text(g, 'a_t', px + tx * v.at * k * 3 + 4, py + ty * v.at * k * 3 + 12, C.orange, 12)
    text(g, `|a| = ${atot.toFixed(1)}`, px + 14, py + 24, C.yellow, 12)
    text(
      g,
      `t = ${t.toFixed(1)} s   v = ${sp.toFixed(1)} m/s   a_n = ${an.toFixed(2)} m/s²`,
      40,
      H - 24,
      C.text,
      13,
    )
    // bar: a_n vs a_t over time
    const bx = W * 0.62,
      bw = W - bx - 30
    text(g, 'a_n(t) = v²/ρ grows as the car speeds up', bx, 40, C.text, 12)
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(bx, H - 70)
    g.lineTo(bx + bw, H - 70)
    g.stroke()
    let amax = 1
    for (let u = 0; u <= Tend; u += 0.1) amax = Math.max(amax, (v.v0 + v.at * u) ** 2 / v.R)
    g.strokeStyle = C.red
    g.lineWidth = 2
    g.beginPath()
    for (let u = 0; u <= Tend; u += 0.1) {
      const a = (v.v0 + v.at * u) ** 2 / v.R,
        X = bx + (u / Tend) * bw,
        Y = H - 70 - (a / amax) * (H - 160)
      u ? g.lineTo(X, Y) : g.moveTo(X, Y)
    }
    g.stroke()
    g.strokeStyle = C.orange
    g.beginPath()
    const Yt = H - 70 - (Math.abs(v.at) / amax) * (H - 160)
    g.moveTo(bx, Yt)
    g.lineTo(bx + bw, Yt)
    g.stroke()
    g.strokeStyle = C.text
    g.beginPath()
    g.moveTo(bx + (t / Tend) * bw, H - 70)
    g.lineTo(bx + (t / Tend) * bw, 60)
    g.stroke()
  }
  return (
    <Lab2D
      title="Curvilinear motion: normal and tangential components"
      sub="a = v̇ e_t + (v²/ρ) e_n — speed change along the path, direction change toward the centre"
      animate
      draw={draw}
      readout={`a_t=\\dot v=${fmt(v.at, 1)}\\ \\text{m/s}^2\\quad a_n=\\dfrac{v^2}{\\rho}\\ (\\text{at }t=0)=${fmt((v.v0 * v.v0) / v.R, 2)}\\ \\text{m/s}^2\\quad \\text{v after 8 s}=${fmt(v.v0 + 8 * v.at, 1)}\\ \\text{m/s}`}
      controls={
        <>
          <Slider
            label="\rho"
            name="radius of curvature"
            def="Radius of the circular path."
            value={v.R}
            min={30}
            max={300}
            step={10}
            unit=" m"
            onChange={(q) => set('R', q)}
          />
          <Slider
            label="v_0"
            name="initial speed"
            def="Speed at t = 0."
            value={v.v0}
            min={0}
            max={30}
            step={1}
            unit=" m/s"
            onChange={(q) => set('v0', q)}
          />
          <Slider
            label="a_t"
            name="tangential acceleration"
            def="Rate of change of speed along the path (negative = braking)."
            value={v.at}
            min={-3}
            max={5}
            step={0.1}
            unit=" m/s²"
            onChange={(q) => set('at', q)}
          />
          <Note>
            Along the path the acceleration has two perpendicular parts: the tangential part a_t = dv/dt
            changes the speed, the normal part a_n = v²/ρ always points toward the centre of curvature and
            changes the direction of the velocity. Even at constant speed a_n ≠ 0 on a curve. The friction (or
            banking) must supply m·a_n: that sets the speed limit on a bend, v_max = √(μgρ) on a flat road.
          </Note>
        </>
      }
    />
  )
}
