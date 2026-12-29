import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, plotBox, text } from '@shared/draw'

export default function L04Beam() {
  const [P, setP] = useState(20),
    [a, setA] = useState(3),
    [wl, setWl] = useState(4)
  const L = 10
  const RB = (P * a + (wl * L * L) / 2) / L,
    RA = P + wl * L - RB
  const xs: number[] = [],
    V: number[] = [],
    M: number[] = []
  for (let k = 0; k <= 400; k++) {
    const x = (L * k) / 400
    xs.push(x)
    V.push(RA - wl * x - (x > a ? P : 0))
    M.push(RA * x - (wl * x * x) / 2 - (x > a ? P * (x - a) : 0))
  }
  const Mmax = Math.max(...M),
    xm = xs[M.indexOf(Mmax)]
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const bx = 60,
      bw = w - 100,
      X = (x: number) => bx + (x / L) * bw,
      by = 70
    g.fillStyle = C.axis
    g.fillRect(bx, by, bw, 8)
    g.fillStyle = C.green
    for (const x of [0, L]) {
      g.beginPath()
      g.moveTo(X(x), by + 8)
      g.lineTo(X(x) - 10, by + 26)
      g.lineTo(X(x) + 10, by + 26)
      g.fill()
    }
    arrow(g, X(a), by - 44, X(a), by - 2, C.orange, 3)
    text(g, `P=${P} kN`, X(a), by - 50, C.orange, 12, 'center')
    g.strokeStyle = C.blue
    g.lineWidth = 1.5
    for (let x = 0.4; x < L; x += 0.8) {
      arrow(g, X(x), by - 22, X(x), by - 2, C.blue, 1.5, 4)
    }
    g.beginPath()
    g.moveTo(bx, by - 22)
    g.lineTo(bx + bw, by - 22)
    g.stroke()
    text(g, `w=${wl} kN/m`, X(L * 0.75), by - 28, C.blue, 12)
    arrow(g, X(0), by + 70, X(0), by + 30, C.green, 3)
    text(g, `R_A=${RA.toFixed(1)}`, X(0) + 6, by + 80, C.green, 12)
    arrow(g, X(L), by + 70, X(L), by + 30, C.green, 3)
    text(g, `R_B=${RB.toFixed(1)}`, X(L) - 70, by + 80, C.green, 12)
    const ph = (h - by - 130) / 2
    const vm = Math.max(...V.map(Math.abs)) * 1.2 || 1,
      mm = Math.max(Mmax, 1) * 1.3
    plotBox(
      g,
      { x: bx, y: by + 100, w: bw, h: ph - 20 },
      [{ x: xs, y: V, color: C.orange, label: 'shear V (kN)' }],
      { xr: [0, L], yr: [-vm, vm] },
    )
    const { X: X2, Y: Y2 } = plotBox(
      g,
      { x: bx, y: by + 100 + ph + 10, w: bw, h: ph - 20 },
      [{ x: xs, y: M, color: C.purple, label: 'bending moment M (kN·m)' }],
      { xr: [0, L], yr: [-mm * 0.05, mm], xlabel: 'x (m)' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X2(xm), Y2(Mmax), 5, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Beam reactions, shear force and bending moment"
      sub="simply supported 10 m beam — point load P plus a uniform load w"
      draw={draw}
      readout={`R_A=${RA.toFixed(1)}\\text{ kN}\\quad R_B=${RB.toFixed(1)}\\text{ kN}\\quad M_{max}=${Mmax.toFixed(1)}\\text{ kN·m at }x=${xm.toFixed(1)}\\text{ m}`}
      controls={
        <>
          <Slider
            label="P"
            value={P}
            min={0}
            max={50}
            step={1}
            unit=" kN"
            name="point load"
            def="Concentrated downward load on the beam."
            onChange={setP}
          />
          <Slider
            label="a"
            value={a}
            min={0.5}
            max={9.5}
            step={0.5}
            unit=" m"
            name="load position"
            def="Distance of the point load from the left support."
            onChange={setA}
          />
          <Slider
            label="w"
            value={wl}
            min={0}
            max={10}
            step={0.5}
            unit=" kN/m"
            name="uniform load"
            def="Distributed load per metre over the whole span."
            onChange={setWl}
          />
          <Note>
            Shear jumps down by P at the point load and slopes down at rate w. The bending moment is largest
            where the shear crosses zero (dM/dx = V) — the white dot.
          </Note>
        </>
      }
    />
  )
}
