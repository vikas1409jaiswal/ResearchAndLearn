import { useMemo, useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import type { Cx } from '@shared/numeric'
import { joukowski } from '../lib/viscous.ts'
import { WingLab } from './WingLab.tsx'

function SectionLab() {
  const [al, setAl] = useState(6),
    [ex, setEx] = useState(0.1),
    [ey, setEy] = useState(0.06)
  const A = useMemo(() => joukowski(al, ex, ey), [al, ex, ey])
  const lines = useMemo(() => {
    const out: Cx[][] = []
    for (let k = -14; k <= 14; k++) {
      let p: Cx = [-4.5, k * 0.2]
      const pts: Cx[] = [p]
      for (let i = 0; i < 500; i++) {
        const f = (q: Cx) => {
          const v = A.vel(q),
            m = Math.hypot(...v) || 1
          return [v[0] / m, v[1] / m] as Cx
        }
        const h = 0.03,
          k1 = f(p),
          k2 = f([p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]])
        p = [p[0] + h * k2[0], p[1] + h * k2[1]]
        const z = A.inv(p)
        if (
          Math.hypot(z[0] - A.zc[0], z[1] - A.zc[1]) < A.R * 1.004 ||
          Math.abs(p[0]) > 5 ||
          Math.abs(p[1]) > 4
        )
          break
        pts.push(p)
      }
      out.push(pts)
    }
    return out
  }, [A])
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const vw = W * 0.62,
      s = Math.min(vw / 10, H / 8),
      cx = vw / 2,
      cy = H / 2
    const P = (p: Cx): [number, number] => [cx + p[0] * s, cy - p[1] * s]
    g.strokeStyle = 'rgba(91,140,255,.8)'
    g.lineWidth = 1.3
    lines.forEach((l) => {
      g.beginPath()
      l.forEach((p, i) => (i ? g.lineTo(...P(p)) : g.moveTo(...P(p))))
      g.stroke()
    })
    g.fillStyle = '#d6b45a'
    g.strokeStyle = '#fff'
    g.lineWidth = 1.5
    g.beginPath()
    A.surf.forEach((p, i) => (i ? g.lineTo(...P(p.s)) : g.moveTo(...P(p.s))))
    g.closePath()
    g.fill()
    g.stroke()
    // pressure arrows: suction (Cp<0) pulls outward (green), positive pushes in (red)
    for (let i = 0; i < A.surf.length; i += 8) {
      const p = A.surf[i],
        c = A.cp[i],
        nx = Math.cos(p.th),
        ny = Math.sin(p.th),
        q = P(p.s),
        L = Math.max(-3, Math.min(1.2, c)) * 14
      g.strokeStyle = c < 0 ? C.green : C.red
      g.lineWidth = 1.5
      g.beginPath()
      g.moveTo(q[0], q[1])
      g.lineTo(q[0] + nx * -L * 1, q[1] - ny * -L * 1)
      g.stroke()
    }
    text(g, `α = ${al}°   C_L = ${A.CL.toFixed(2)}`, 14, 22, C.text, 13)
    text(g, 'green ↑ = suction (Cp < 0), red ↓ = pressure', 14, H - 12, C.axis, 11)
    const n = A.surf.length,
      X = A.surf.map((p) => p.s[0]),
      x0 = Math.min(...X)
    const iLE = X.indexOf(x0),
      iTE = X.indexOf(Math.max(...X))
    const arc = (a: number, b: number) => {
      const o: number[] = []
      for (let i = a; ; i = (i + 1) % n) {
        o.push(i)
        if (i === b) break
      }
      return o
    }
    const up = arc(iTE, iLE),
      lo = arc(iLE, iTE)
    const cv = (ids: number[], color: string, label: string) => {
      const s = ids.slice().sort((p, q) => X[p] - X[q])
      return { x: s.map((i) => (X[i] - x0) / A.chord), y: s.map((i) => Math.max(-6, -A.cp[i])), color, label }
    }
    plotBox(
      g,
      { x: W * 0.7, y: 36, w: W * 0.27, h: H - 110 },
      [cv(up, C.orange, 'upper surface'), cv(lo, C.cyan, 'lower surface')],
      { xlabel: 'x / chord', ylabel: '−Cp', xr: [0, 1] },
    )
  }
  return (
    <Lab2D
      title="Airfoil lift: Joukowski potential flow with the Kutta condition"
      sub="streamlines, suction peak, C_L"
      draw={draw}
      readout={`\\Gamma=4\\pi U R\\sin(\\alpha+\\beta)\\qquad C_L=\\dfrac{2\\Gamma}{Uc}=${A.CL.toFixed(2)}\\qquad \\text{thin-airfoil: }C_L\\approx2\\pi(\\alpha-\\alpha_0)=${(2 * Math.PI * ((al * Math.PI) / 180 + Math.atan2(ey, 1 + ex))).toFixed(2)}`}
      controls={
        <>
          <Slider
            label="\alpha"
            name="angle of attack"
            def="Angle between the chord and the incoming stream. Lift grows linearly with α in potential flow; a real wing stalls beyond ~15° when the boundary layer separates."
            value={al}
            min={-6}
            max={20}
            unit="°"
            onChange={setAl}
          />
          <Slider
            label="t"
            name="thickness"
            def="Horizontal offset of the generating circle: moves the circle centre left, thickening the section."
            value={ex}
            min={0.02}
            max={0.25}
            step={0.01}
            unit=""
            onChange={setEx}
          />
          <Slider
            label="m"
            name="camber"
            def="Vertical offset of the generating circle: curves the mean line. Positive camber gives lift even at α = 0 (negative zero-lift angle)."
            value={ey}
            min={0}
            max={0.2}
            step={0.01}
            unit=""
            onChange={setEy}
          />
          <Note>
            The circulation is set so that the flow leaves the sharp trailing edge smoothly (Kutta condition).
            Without it, the flow would whip around the edge at infinite speed. Raise α: the suction peak near
            the leading edge grows (the real-flow stall comes from the adverse gradient behind that peak). Add
            camber: lift at α=0.
          </Note>
        </>
      }
    />
  )
}

export default function L11Airfoil() {
  return (
    <>
      <WingLab />
      <SectionLab />
    </>
  )
}
