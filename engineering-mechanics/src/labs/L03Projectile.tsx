import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

const G = { earth: 9.81, moon: 1.62, mars: 3.71 } as const
type Pl = keyof typeof G
export default function L03Projectile() {
  const [v0, setV] = useState(30),
    [ang, setAng] = useState(45),
    [h0, setH] = useState(0),
    [pl, setPl] = useState<Pl>('earth')
  const g_ = G[pl],
    a = (ang * Math.PI) / 180,
    vx = v0 * Math.cos(a),
    vy = v0 * Math.sin(a)
  const tf = (vy + Math.sqrt(vy * vy + 2 * g_ * h0)) / g_
  const range = vx * tf,
    hmax = h0 + (vy * vy) / (2 * g_)
  const path = (aa: number) => {
    const xs: number[] = [],
      ys: number[] = [],
      vxx = v0 * Math.cos(aa),
      vyy = v0 * Math.sin(aa),
      T = (vyy + Math.sqrt(vyy * vyy + 2 * g_ * h0)) / g_
    for (let k = 0; k <= 80; k++) {
      const t = (T * k) / 80
      xs.push(vxx * t)
      ys.push(h0 + vyy * t - 0.5 * g_ * t * t)
    }
    return { xs, ys }
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number, tm: number) => {
    const main = path(a),
      comp = path(Math.PI / 2 - a)
    const xmax = Math.max(range, Math.max(...comp.xs), 10) * 1.08,
      ymax = Math.max(hmax, Math.max(...comp.ys), 5) * 1.15
    const box = { x: 60, y: 24, w: w - 90, h: h - 80 }
    const { X, Y } = plotBox(
      g,
      box,
      [
        { x: comp.xs, y: comp.ys, color: '#3a4a6b', dash: [4, 4] },
        { x: main.xs, y: main.ys, color: C.blue },
      ],
      { xr: [0, xmax], yr: [0, ymax], xlabel: 'x (m)', ylabel: 'y (m)' },
    )
    const t = (tm * 0.8) % (tf + 0.6),
      tt = Math.min(t, tf)
    const px = vx * tt,
      py = Math.max(0, h0 + vy * tt - 0.5 * g_ * tt * tt)
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(px), Y(py), 7, 0, 7)
    g.fill()
    g.strokeStyle = C.green
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(X(px), Y(py))
    g.lineTo(X(px) + vx * 2, Y(py))
    g.stroke()
    g.strokeStyle = C.red
    g.beginPath()
    g.moveTo(X(px), Y(py))
    g.lineTo(X(px), Y(py) - (vy - g_ * tt) * 2)
    g.stroke()
    text(
      g,
      'dashed: complementary angle (90° − θ) → same range when h₀ = 0',
      box.x + 8,
      box.y + 36,
      C.axis,
      11,
    )
  }
  return (
    <Lab2D
      title="Projectile motion"
      sub="constant gravity, no drag — independent horizontal and vertical motions"
      animate
      draw={draw}
      readout={`R=${range.toFixed(1)}\\text{ m}\\quad H_{max}=${hmax.toFixed(1)}\\text{ m}\\quad T=${tf.toFixed(2)}\\text{ s}\\quad g=${g_}\\text{ m/s}^2`}
      controls={
        <>
          <Choice
            label="Gravity"
            value={pl}
            options={[
              ['earth', 'Earth'],
              ['moon', 'Moon'],
              ['mars', 'Mars'],
            ]}
            onChange={setPl}
          />
          <Slider
            label="v₀"
            value={v0}
            min={5}
            max={60}
            step={1}
            unit=" m/s"
            name="launch speed"
            def="Initial speed of the projectile."
            onChange={setV}
          />
          <Slider
            label="θ"
            value={ang}
            min={5}
            max={85}
            step={1}
            unit="°"
            name="launch angle"
            def="Angle above the horizontal."
            onChange={setAng}
          />
          <Slider
            label="h₀"
            value={h0}
            min={0}
            max={50}
            step={1}
            unit=" m"
            name="launch height"
            def="Height above the landing level."
            onChange={setH}
          />
          <Note>
            Green arrow: horizontal velocity (constant). Red arrow: vertical velocity (changes by g every
            second). From the ground the range peaks at 45°; from a height the best angle is below 45°.
          </Note>
        </>
      }
    />
  )
}
