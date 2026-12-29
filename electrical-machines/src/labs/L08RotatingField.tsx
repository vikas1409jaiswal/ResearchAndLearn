import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { useState } from 'react'

export default function L08RotatingField() {
  const [v, set] = useVals({ f: 50, P: 2 })
  const [rev, setRev] = useState(false)
  const ns = (120 * v.f) / v.P
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const slow = 0.4 // displayed electrical cycles per second
    const wt = 2 * Math.PI * slow * t,
      dir = rev ? -1 : 1
    const cur = [0, 1, 2].map((k) => Math.sin(wt - (dir * (k * 2 * Math.PI)) / 3))
    const cx = W * 0.27,
      cy = H / 2,
      R = Math.min(W * 0.22, H * 0.4)
    g.strokeStyle = C.axis
    g.lineWidth = 2
    g.beginPath()
    g.arc(cx, cy, R, 0, 7)
    g.stroke()
    const cols = [C.red, C.green, C.blue],
      names = ['a', 'b', 'c']
    let bx = 0,
      by = 0
    cur.forEach((i, k) => {
      const ang = -(k * 2 * Math.PI) / 3 + (Math.PI / 2) * 0
      const dx = Math.cos(ang),
        dy = Math.sin(ang)
      g.strokeStyle = cols[k]
      g.setLineDash([3, 4])
      g.lineWidth = 1
      g.beginPath()
      g.moveTo(cx - R * dx, cy - R * dy)
      g.lineTo(cx + R * dx, cy + R * dy)
      g.stroke()
      g.setLineDash([])
      text(g, names[k], cx + (R + 12) * dx - 4, cy + (R + 12) * dy + 4, cols[k], 13)
      bx += i * dx
      by += i * dy
      arrow(g, cx, cy, cx + i * dx * R * 0.55, cy + i * dy * R * 0.55, cols[k], 2, 6)
    })
    arrow(g, cx, cy, cx + bx * R * 0.55, cy + by * R * 0.55, C.yellow, 4, 10)
    text(
      g,
      `|B| = ${Math.hypot(bx, by).toFixed(2)}  (1.5 × peak of one phase)`,
      cx - R,
      cy + R + 36,
      C.yellow,
      12,
    )
    const ts = lin(0, 1 / slow, 150)
    const { X, Y } = plotBox(
      g,
      { x: W * 0.55, y: 24, w: W * 0.4, h: H - 80 },
      [0, 1, 2].map((k) => ({
        x: ts,
        y: ts.map((q) => Math.sin(2 * Math.PI * slow * q - (dir * (k * 2 * Math.PI)) / 3)),
        color: cols[k],
        label: `i_${names[k]}`,
      })),
      { xlabel: 'time (one electrical cycle)', xr: [0, 1 / slow], yr: [-1.2, 1.2] },
    )
    const tm = t % (1 / slow)
    g.strokeStyle = C.text
    g.beginPath()
    g.moveTo(X(tm), Y(-1.2))
    g.lineTo(X(tm), Y(1.2))
    g.stroke()
  }
  return (
    <Lab2D
      title="Rotating magnetic field of a three-phase stator"
      sub="three 120°-displaced windings fed with three 120°-shifted currents"
      animate
      draw={draw}
      readout={`n_s=\\dfrac{120f}{P}=${fmt(ns, 0)}\\ \\text{rpm}\\quad \\omega_s=\\dfrac{2\\omega_e}{P}=${fmt((2 * Math.PI * ns) / 60, 1)}\\ \\text{rad/s}\\quad B_{res}=\\tfrac32B_{max}\\ \\text{(constant)}\\quad \\text{sequence ${rev ? 'a–c–b: reversed' : 'a–b–c: forward'}}`}
      controls={
        <>
          <Slider
            label="f"
            name="supply frequency"
            def="Electrical supply frequency."
            value={v.f}
            min={20}
            max={100}
            step={1}
            unit=" Hz"
            onChange={(x) => set('f', x)}
          />
          <Slider
            label="P"
            name="number of poles"
            def="Poles produced by the winding layout."
            value={v.P}
            min={2}
            max={12}
            step={2}
            unit=""
            onChange={(x) => set('P', x)}
          />
          <Btn on={rev} onClick={() => setRev(!rev)}>
            Swap two phases
          </Btn>
          <Note>
            The animation runs slowly so you can follow it (the real field rotates at n_s). Each phase makes a
            pulsating field along its own axis; the three add to a field of constant magnitude 3/2 B_max
            rotating at synchronous speed. Swapping any two supply leads reverses the sequence and the
            direction of rotation — the standard way to reverse an induction motor. More poles give a slower
            field.
          </Note>
        </>
      }
    />
  )
}
