import { useRef, useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { rk4 } from '@shared/numeric'
import { C, plotBox, text } from '@shared/draw'

/** x1' = x2, x2' = -a1 x1 - a2 x2 + b u, u = -k1 x1 - k2 x2. Closed-loop poles -σ ± jω. */
export default function L06StateSpace() {
  const [a1, setA1] = useState(-1),
    [a2, setA2] = useState(0.2),
    b = 1
  const [sig, setSig] = useState(1.5),
    [wd, setWd] = useState(2)
  const k1 = (sig * sig + wd * wd - a1) / b,
    k2 = (2 * sig - a2) / b
  const f = (_t: number, x: number[]) => [x[1], -a1 * x[0] - a2 * x[1] - b * (k1 * x[0] + k2 * x[1])]
  const open = (_t: number, x: number[]) => [x[1], -a1 * x[0] - a2 * x[1]]
  const trail = useRef<number[][]>([])
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const pw = Math.min(H - 60, W * 0.5),
      cx = 40 + pw / 2,
      cy = H / 2,
      sc = pw / 7
    g.strokeStyle = '#26324a'
    for (let v = -3; v <= 3; v++) {
      g.beginPath()
      g.moveTo(cx + v * sc, cy - 3.5 * sc)
      g.lineTo(cx + v * sc, cy + 3.5 * sc)
      g.moveTo(cx - 3.5 * sc, cy + v * sc)
      g.lineTo(cx + 3.5 * sc, cy + v * sc)
      g.stroke()
    }
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(cx - 3.5 * sc, cy)
    g.lineTo(cx + 3.5 * sc, cy)
    g.moveTo(cx, cy - 3.5 * sc)
    g.lineTo(cx, cy + 3.5 * sc)
    g.stroke()
    text(g, 'x₁ (position)', cx + 3.5 * sc - 4, cy - 6, C.axis, 11, 'right')
    text(g, 'x₂ (velocity)', cx + 6, cy - 3.5 * sc + 12, C.axis, 11)
    const starts: [number, number][] = [
      [2.5, 0],
      [-2.5, 0],
      [0, 2.5],
      [0, -2.5],
      [2, 2],
      [-2, -2],
    ]
    starts.forEach(([x0, y0], i) => {
      let x = [x0, y0]
      g.strokeStyle = ['#5b8cff', '#3ddc84', '#ffb347', '#b48cff', '#4fd6e8', '#ff9fb2'][i]
      g.lineWidth = 1.6
      g.beginPath()
      g.moveTo(cx + x[0] * sc, cy - x[1] * sc)
      for (let k = 0; k < 600; k++) {
        x = rk4(f, 0, x, 0.01)
        if (Math.abs(x[0]) > 3.4 || Math.abs(x[1]) > 3.4) break
        g.lineTo(cx + x[0] * sc, cy - x[1] * sc)
      }
      g.stroke()
    })
    // animated state following the closed-loop law from (2.5, 0)
    const T = t % 6,
      x = (() => {
        let s = [2.5, 0]
        for (let k = 0; k < Math.round(T / 0.01); k++) s = rk4(f, 0, s, 0.01)
        return s
      })()
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(cx + x[0] * sc, cy - x[1] * sc, 6, 0, 7)
    g.fill()
    trail.current = [...trail.current.slice(-1), x]
    // time response
    const ts: number[] = [],
      y1: number[] = [],
      y2: number[] = []
    let s = [2.5, 0],
      so = [2.5, 0]
    const ts2: number[] = [],
      yo: number[] = []
    for (let k = 0; k <= 400; k++) {
      const tt = k * 0.015
      ts.push(tt)
      y1.push(s[0])
      s = rk4(f, 0, s, 0.015)
      ts2.push(tt)
      yo.push(Math.max(-8, Math.min(8, so[0])))
      so = rk4(open, 0, so, 0.015)
    }
    void y2
    plotBox(
      g,
      { x: 40 + pw + 50, y: 30, w: W - pw - 120, h: H - 110 },
      [
        { x: ts, y: y1, color: C.green, label: 'closed loop' },
        { x: ts2, y: yo, color: C.red, label: 'open loop', dash: [4, 4] },
      ],
      { xlabel: 'time (s)', ylabel: 'x₁', yr: [-3, 3] },
    )
  }
  return (
    <Lab2D
      title="State-space: phase portrait and pole placement"
      sub="ẋ = Ax + Bu with u = −Kx"
      animate
      draw={draw}
      readout={`A=\\begin{bmatrix}0&1\\\\${(-a1).toFixed(1)}&${(-a2).toFixed(1)}\\end{bmatrix}\\quad \\lambda^2${a2 < 0 ? '-' : '+'}${Math.abs(a2).toFixed(1)}\\lambda${a1 < 0 ? '-' : '+'}${Math.abs(a1).toFixed(1)}=0\\quad K=[${k1.toFixed(2)},\\ ${k2.toFixed(2)}]\\quad \\text{poles } -${sig}\\pm j${wd}`}
      controls={
        <>
          <Slider
            label="\sigma"
            value={sig}
            min={0.2}
            max={4}
            step={0.1}
            unit=""
            name="pole real part"
            def="Desired closed-loop poles at −σ ± jω_d; larger σ = faster decay."
            onChange={setSig}
          />
          <Slider
            label="\omega_d"
            value={wd}
            min={0}
            max={5}
            step={0.1}
            unit=" rad/s"
            name="pole imaginary part"
            def="Oscillation frequency of the closed loop; 0 places two real poles at −σ."
            onChange={setWd}
          />
          <Slider
            label="a_1"
            value={a1}
            min={-3}
            max={3}
            step={0.1}
            unit=""
            name="open-loop stiffness term"
            def="Negative value = an unstable (inverted-pendulum-like) open-loop plant."
            onChange={setA1}
          />
          <Slider
            label="a_2"
            value={a2}
            min={-1}
            max={2}
            step={0.1}
            unit=""
            name="open-loop damping term"
            def="Open-loop damping term."
            onChange={setA2}
          />
          <Note>
            The plant has char. polynomial λ² + a₂λ + a₁; with u = −Kx it becomes λ² + (a₂+k₂)λ + (a₁+k₁), so
            choosing K places the poles anywhere (the system is controllable). With ω_d = 0 the trajectories
            go straight in (node); with ω_d &gt; 0 they spiral into the origin (focus).
          </Note>
        </>
      }
    />
  )
}
