import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, line, plotBox, text } from '@shared/draw'

const g0 = 9.81,
  rho = 1000
export function Torricelli() {
  const [H, setH] = useState(4)
  const [y, setY] = useState(1.5) // orifice height above the floor
  const h = H - y,
    v = Math.sqrt(2 * g0 * Math.max(h, 0)),
    range = 2 * Math.sqrt(Math.max(h * y, 0))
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

export function Venturi() {
  const [D1, setD1] = useState(100)
  const [D2, setD2] = useState(50)
  const [Q, setQ] = useState(10)
  const A1 = Math.PI * (D1 / 2000) ** 2,
    A2 = Math.PI * (D2 / 2000) ** 2,
    q = Q / 1000
  const v1 = q / A1,
    v2 = q / A2,
    dp = 0.5 * rho * (v2 * v2 - v1 * v1),
    p1 = 50e3
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const cy = H * 0.36,
      sc = 1.2,
      d1 = D1 * sc,
      d2 = D2 * sc,
      xa = 50,
      xb = W * 0.3,
      xc = W * 0.5,
      xd = W * 0.8
    const half = (x: number) =>
      (x < xa
        ? d1
        : x < xb
          ? d1 + ((d2 - d1) * (x - xa)) / (xb - xa)
          : x < xc
            ? d2
            : x < xd
              ? d2 + ((d1 - d2) * (x - xc)) / (xd - xc)
              : d1) / 2
    g.fillStyle = '#1d4e89'
    g.beginPath()
    g.moveTo(20, cy - d1 / 2)
    for (let x = 20; x <= W - 20; x += 4) g.lineTo(x, cy - half(Math.min(x, xd + 1)))
    for (let x = W - 20; x >= 20; x -= 4) g.lineTo(x, cy + half(Math.min(x, xd + 1)))
    g.closePath()
    g.fill()
    g.strokeStyle = '#8fa3c7'
    g.lineWidth = 3
    g.stroke()
    arrow(g, 30, cy, 30 + Math.min(70, v1 * 12), cy, C.orange, 3)
    arrow(g, (xb + xc) / 2 - 20, cy, (xb + xc) / 2 - 20 + Math.min(110, v2 * 12), cy, C.orange, 3)
    text(g, `v₁ = ${v1.toFixed(2)} m/s`, 30, cy - d1 / 2 - 8, C.orange)
    text(g, `v₂ = ${v2.toFixed(2)} m/s`, (xb + xc) / 2 - 20, cy - d2 / 2 - 8, C.orange)
    // pressure profile (HGL) below the pipe
    const xs: number[] = [],
      ps: number[] = []
    for (let x = xa - 20; x <= xd; x += 6) {
      const d = (half(x) * 2) / sc / 1000,
        v = q / (Math.PI * (d / 2) ** 2)
      xs.push(x)
      ps.push((p1 + 0.5 * rho * (v1 * v1 - v * v)) / 1000)
    }
    plotBox(g, { x: 60, y: cy + 110, w: W - 100, h: H - cy - 160 }, [{ x: xs, y: ps, color: C.green }], {
      ylabel: 'gauge pressure (kPa)',
      xlabel: 'position along the pipe →',
      yr: [Math.min(...ps, 0) - 5, 60],
    })
  }
  return (
    <Lab2D
      title="Venturi meter — Bernoulli + continuity"
      sub="pressure drops where the flow speeds up"
      draw={draw}
      readout={`v_1=\\dfrac{Q}{A_1}=${v1.toFixed(2)},\\ v_2=${v2.toFixed(2)}\\ \\text{m/s}\\qquad p_1-p_2=\\tfrac12\\rho(v_2^2-v_1^2)=${(dp / 1000).toFixed(2)}\\ \\text{kPa}\\ \\ (=${(dp / (rho * g0)).toFixed(2)}\\ \\text{m of water})`}
      controls={
        <>
          <Slider
            label="D_1"
            value={D1}
            min={50}
            max={150}
            unit=" mm"
            name="pipe diameter"
            def="Diameter of the wide inlet section."
            onChange={(v) => {
              setD1(v)
              setD2((p) => Math.min(p, v - 10))
            }}
          />
          <Slider
            label="D_2"
            value={D2}
            min={20}
            max={Math.max(D1 - 10, 30)}
            unit=" mm"
            name="throat diameter"
            def="Diameter of the narrow throat; the smaller it is, the larger the pressure drop."
            onChange={setD2}
          />
          <Slider
            label="Q"
            value={Q}
            min={1}
            max={30}
            step={0.5}
            unit=" L/s"
            name="flow rate"
            def="Volume flow rate through the pipe (continuity: Q = A v is the same everywhere)."
            onChange={setQ}
          />
          <Note>
            Measuring p₁ − p₂ with a manometer gives Q (so a venturi is a flow meter): Q = A₂ √(2Δp/ρ / (1 −
            (A₂/A₁)²)). Pressure recovers downstream in this ideal, loss-free model.
          </Note>
        </>
      }
    />
  )
}
export default function L05Bernoulli() {
  return (
    <>
      <Torricelli />
      <Venturi />
    </>
  )
}
