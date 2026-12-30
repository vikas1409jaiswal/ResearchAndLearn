import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, line, plotBox, text } from '@shared/draw'
import { torricelli } from '../lib/motion.ts'
import { VenturiLab } from './VenturiLab.tsx'

const g0 = 9.81
export function Torricelli() {
  const [H, setH] = useState(4)
  const [y, setY] = useState(1.5) // orifice height above the floor
  const { v, range } = torricelli(H, y)
  const draw = (g: CanvasRenderingContext2D, W: number, Hh: number) => {
    const sc = Math.min((Hh - 70) / 6, 70),
      x0 = 100,
      fy = Hh - 40
    g.fillStyle = '#26324a'
    g.fillRect(0, fy, W, 40)
    g.fillStyle = '#1d4e89'
    g.fillRect(x0 - 70, fy - H * sc, 70, H * sc)
    g.strokeStyle = '#8fa3c7'
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(x0 - 70, fy - 6 * sc)
    g.lineTo(x0 - 70, fy)
    g.lineTo(x0, fy)
    g.lineTo(x0, fy - y * sc - 5)
    g.moveTo(x0, fy - y * sc + 5)
    g.lineTo(x0, fy - 6 * sc)
    g.stroke()
    // jet path: x = v t, drop = g t²/2
    const pts: [number, number][] = []
    const T = Math.sqrt((2 * y) / g0)
    for (let i = 0; i <= 40; i++) {
      const t = (T * i) / 40
      pts.push([x0 + v * t * sc, fy - y * sc + 0.5 * g0 * t * t * sc])
    }
    line(g, pts, C.cyan, 3)
    arrow(g, x0 + 4, fy - y * sc, x0 + 4 + Math.min(70, v * 7), fy - y * sc, C.orange, 2)
    text(g, `v = ${v.toFixed(1)} m/s`, x0 + 10, fy - y * sc - 10, C.orange)
    g.strokeStyle = C.axis
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(x0 + range * sc, fy - 12)
    g.lineTo(x0 + range * sc, fy + 6)
    g.stroke()
    g.setLineDash([])
    text(g, `range ${range.toFixed(2)} m`, x0 + range * sc, fy + 22, C.text, 12, 'center')
    // range-vs-orifice-height curve
    const ys: number[] = [],
      rs: number[] = []
    for (let k = 0; k <= 50; k++) {
      const yy = (H * k) / 50
      ys.push(yy)
      rs.push(2 * Math.sqrt(Math.max((H - yy) * yy, 0)))
    }
    const { X, Y } = plotBox(g, { x: W - 250, y: 30, w: 200, h: 150 }, [{ x: ys, y: rs, color: C.orange }], {
      xlabel: 'orifice height y (m)',
      ylabel: 'range (m)',
    })
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(y), Y(range), 4, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Tank with an orifice — Torricelli's law"
      sub="Bernoulli between the free surface and the jet"
      draw={draw}
      readout={`v=\\sqrt{2g(H-y)}=${v.toFixed(2)}\\ \\text{m/s}\\qquad x=2\\sqrt{y\\,(H-y)}=${range.toFixed(2)}\\ \\text{m}\\qquad x_{max}=H\\ \\text{at}\\ y=H/2`}
      controls={
        <>
          <Slider
            label="H"
            value={H}
            min={1}
            max={6}
            step={0.1}
            unit=" m"
            name="water level"
            def="Height of the free surface above the floor (kept constant — a large tank)."
            onChange={(v) => {
              setH(v)
              setY((p) => Math.min(p, v - 0.1))
            }}
          />
          <Slider
            label="y"
            value={y}
            min={0.1}
            max={Math.max(H - 0.1, 0.2)}
            step={0.05}
            unit=" m"
            name="orifice height"
            def="Height of the hole above the floor. The jet speed depends on the depth below the surface, H − y."
            onChange={setY}
          />
          <Note>
            Deeper hole → faster jet but shorter fall. The product is largest at mid-height, which is why the
            range curve peaks at y = H/2.
          </Note>
        </>
      }
    />
  )
}

export default function L05Bernoulli() {
  return (
    <>
      <VenturiLab />
      <Torricelli />
    </>
  )
}
