import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, text } from '@shared/draw'

export default function L01Lami() {
  const [a, setA] = useState(40),
    [b, setB] = useState(55),
    [W, setW] = useState(100)
  const ar = (a * Math.PI) / 180,
    br = (b * Math.PI) / 180
  const s = Math.sin(ar + br)
  const T1 = (W * Math.cos(br)) / s,
    T2 = (W * Math.cos(ar)) / s
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const cx = w * 0.28,
      cy = h * 0.5,
      L = Math.min(w * 0.22, h * 0.4)
    const ax = cx - L * Math.cos(ar),
      ay = cy - L * Math.sin(ar),
      bx = cx + L * Math.cos(br),
      by = cy - L * Math.sin(br)
    g.strokeStyle = C.axis
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(ax, ay)
    g.lineTo(cx, cy)
    g.lineTo(bx, by)
    g.stroke()
    g.fillStyle = C.axis
    for (const [x, y] of [
      [ax, ay],
      [bx, by],
    ]) {
      g.beginPath()
      g.arc(x, y, 6, 0, 7)
      g.fill()
    }
    g.fillStyle = C.blue
    g.fillRect(cx - 18, cy + 50, 36, 30)
    g.strokeStyle = C.text
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(cx, cy)
    g.lineTo(cx, cy + 50)
    g.stroke()
    text(g, `W = ${W} N`, cx, cy + 98, C.blue, 13, 'center')
    text(g, `α=${a}°`, ax + 28, ay + 40, C.orange, 12)
    text(g, `β=${b}°`, bx - 70, by + 40, C.green, 12)
    text(g, `T₁=${T1.toFixed(1)} N`, ax - 10, ay - 10, C.orange, 13)
    text(g, `T₂=${T2.toFixed(1)} N`, bx - 50, by - 10, C.green, 13)
    // force triangle (head to tail): T1 then T2 then W closes it
    const k = Math.min(
        (h * 0.5) / Math.max(W, T1 * Math.sin(ar), T2 * Math.sin(br)),
        (w * 0.28) / Math.max(T1 * Math.cos(ar), T2 * Math.cos(br)),
        3,
      ),
      ox = w * 0.62 + T1 * Math.cos(ar) * k * 0.5,
      oy = h * 0.78
    const p1: [number, number] = [ox + -T1 * Math.cos(ar) * k, oy - T1 * Math.sin(ar) * k]
    const p2: [number, number] = [p1[0] + T2 * Math.cos(br) * k, p1[1] - T2 * Math.sin(br) * k]
    arrow(g, ox, oy, p1[0], p1[1], C.orange, 3)
    arrow(g, p1[0], p1[1], p2[0], p2[1], C.green, 3)
    arrow(g, p2[0], p2[1], ox, oy, C.blue, 3)
    text(g, 'force triangle (closed ⇒ equilibrium)', ox - 90, oy + 24, C.axis, 12)
    text(g, 'Lami: T₁/sin(90°−β) = T₂/sin(90°−α) = W/sin(α+β)', w * 0.4, 24, C.axis, 12)
  }
  return (
    <Lab2D
      title="Equilibrium of a particle — Lami's theorem"
      sub="a weight hung from two cables; the three forces form a closed triangle"
      draw={draw}
      readout={`T_1=\\frac{W\\cos\\beta}{\\sin(\\alpha+\\beta)}=${T1.toFixed(1)}\\ \\text{N}\\quad T_2=\\frac{W\\cos\\alpha}{\\sin(\\alpha+\\beta)}=${T2.toFixed(1)}\\ \\text{N}`}
      controls={
        <>
          <Slider
            label="α"
            value={a}
            min={10}
            max={80}
            step={1}
            unit="°"
            name="left cable angle"
            def="Angle of the left cable above the horizontal."
            onChange={setA}
          />
          <Slider
            label="β"
            value={b}
            min={10}
            max={80}
            step={1}
            unit="°"
            name="right cable angle"
            def="Angle of the right cable above the horizontal."
            onChange={setB}
          />
          <Slider
            label="W"
            value={W}
            min={20}
            max={300}
            step={5}
            unit=" N"
            name="weight"
            def="The hanging load, acting straight down."
            onChange={setW}
          />
          <Note>
            Flatten the cables (small α, β) and the tensions explode — a taut wire can never be perfectly
            horizontal under a load. With α = β the tensions are equal: T = W / (2 sin α).
          </Note>
        </>
      }
    />
  )
}
