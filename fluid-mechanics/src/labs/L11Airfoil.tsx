import { Btn, Note, Sl, Slider } from '@shared/components/Controls'
import { Lab, Lab2D } from '@shared/components/Lab'
import { Label, Path } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { cssColor } from '@shared/three/math/color'
import { type Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { joukowski, wing } from '../lib/viscous.ts'
import { Vector } from './Vector.tsx'
import { useMemo, useState } from 'react'
import { C, plotBox, text } from '@shared/draw'
import { type Cx } from '@shared/numeric'

function WingLab() {
  const [v, set] = useVals({ al: 6, AR: 6 })
  const clock = useClock(4)
  const section = joukowski(v.al, 0.1, 0.06)
  const w = wing(section.CL, v.AR)
  const chord = 1.4
  const half = (v.AR * chord) / 2
  const al = (v.al * Math.PI) / 180
  // The section, turned to the angle of attack; the stream is along x
  const profile = section.surf
    .filter((_, i) => i % 6 === 0)
    .map((p) => {
      const x = (p.s[0] / section.chord) * chord,
        z = (p.s[1] / section.chord) * chord
      return {
        x: x * Math.cos(al) + z * Math.sin(al),
        z: -x * Math.sin(al) + z * Math.cos(al),
        i: section.surf.indexOf(p),
      }
    })
  const stations = lin(-half, half, 24)
  // An elliptic planform
  const local = (y: number) => Math.sqrt(Math.max(0, 1 - (y / half) ** 2)) * (4 / Math.PI)
  const skin: Vec3[][] = stations.map((y) => profile.map((p): Vec3 => [p.x * local(y), y, p.z * local(y)]))
  // Trailing vortices: helices from near the tips, turning faster for more lift
  const tip = (side: number): Vec3[] =>
    lin(0, 5, 160).map((x): Vec3 => {
      const grow = 0.12 + 0.08 * x
      const a = side * Math.sign(w.CL) * (x * 6 - (clock.t * Math.PI) / 2)
      return [x + 0.3, side * (half * 0.82) + grow * Math.cos(a), grow * Math.sin(a) - w.downwash * x * 2]
    })

  return (
    <Lab
      title="A finite wing with its bound and trailing vortices"
      sub="elliptic wing; the lift comes with a vortex along the span that leaves at the tips"
      cam={{ dist: 14, az: -48, el: 26, target: [1, 0, 0] }}
      grid={false}
      readout={`C_{L,section}=${fmt(section.CL)}\\quad C_L=C_{L,section}\\dfrac{AR}{AR+2}=${fmt(w.CL)}\\quad C_{D,i}=\\dfrac{C_L^2}{\\pi AR}=${fmt(w.CDi, 4)}\\quad \\epsilon=\\dfrac{C_L}{\\pi AR}=${fmt((w.downwash * 180) / Math.PI)}^\\circ`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="al"
            label="\alpha"
            name="angle of attack"
            def="Angle between the chord and the stream. The theory holds until the flow separates, near 15°."
            min={-6}
            max={15}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="AR"
            label="AR"
            name="aspect ratio"
            def="Span squared divided by wing area. Gliders have long thin wings with a large value."
            min={3}
            max={12}
            step={1}
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Note>
            The white line is the bound vortex; the coloured spirals are the trailing vortices. They push the
            air behind the wing downwards, which tilts the lift back: that is induced drag.
          </Note>
        </>
      }
    >
      <GridSurface rows={skin} color={(_, i) => cssColor((2 - section.cp[profile[i].i]) / 5)} />
      <Path points={stations.map((y): Vec3 => [0, y, 0.25])} width={4} />
      <Path points={tip(1)} color="#ffb347" width={2} />
      <Path points={tip(-1)} color="#7fe0ff" width={2} />
      <Vector at={[0, 0, 0.4]} v={[0, 0, w.CL * 1.6]} color="#3ddc84" th={0.05} />
      <Vector at={[0.3, 0, 0.4]} v={[w.CDi * 8, 0, 0]} color="#ff5560" th={0.04} />
      <Vector at={[-3.2, 0, 0]} v={[1.4, 0, 0]} color="#ffb347" th={0.04} />
      <Label position={[-3.2, 0, 0.35]}>stream</Label>
      <Label position={[0, 0, 0.6 + Math.max(0, w.CL) * 1.6]}>lift</Label>
      <Label position={[0, -half - 0.3, 0.3]}>bound vortex</Label>
      <Label position={[4.6, half * 0.82, 0.7]}>trailing vortex</Label>
    </Lab>
  )
}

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
