import { Note, Sl, Btn, Slider } from '@shared/components/Controls'
import { LabSplit, Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Label, Path, Pt } from '@shared/three/parts/basic'
import { fieldLine } from '@shared/three/math/field'
import { type Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals, useRaf } from '@shared/vals'
import { sphereCd, stokesSphere, sphereCd as Cd, terminal } from '../lib/viscous.ts'
import { Vector } from './Vector.tsx'
import { useRef, useState } from 'react'
import { reducedMotion } from '@shared/three/useClock'

const A = 1 // sphere radius in the picture

function SphereFlowLab() {
  const [v, set] = useVals({ logRe: 2 })
  const Re = 10 ** v.logRe
  const Cd = sphereCd(Re)
  // Creeping flow is symmetric fore and aft; a wake opens behind as Re grows
  const wake = Math.min(1, Math.max(0, (v.logRe - 1) / 1.5))
  const separation = v.logRe > 4.6 ? 120 : 80 + 40 * (1 - wake)
  const field = (p: Vec3): Vec3 => {
    const r = Math.hypot(p[1], p[2])
    const [ux, ur] = stokesSphere(p[0], r, A, 1)
    return [ux, r > 0 ? (ur * p[1]) / r : 0, r > 0 ? (ur * p[2]) / r : 0]
  }
  const seeds = lin(0, 2 * Math.PI, 8)
    .slice(1)
    .flatMap((a) => [0.35, 1, 1.7].map((r): Vec3 => [-4, r * Math.cos(a), r * Math.sin(a)]))
  // Behind the sphere the lines are pushed out to the width of the wake
  const bend = (p: Vec3): Vec3 => {
    const behind = Math.min(1, Math.max(0, p[0] / A))
    const r = Math.hypot(p[1], p[2])
    const grow = r > 0 ? Math.hypot(r, wake * behind * (v.logRe > 4.6 ? 0.6 : 0.95)) / r : 1
    return [p[0], p[1] * grow, p[2] * grow]
  }
  const lines = seeds.map((s) => fieldLine(field, s, 0.12, 80, (p) => p[0] < 4).map(bend))
  const eddy = (sign: number) =>
    lin(0, 2 * Math.PI, 30).map((t): Vec3 => [
      A * (1.15 + 0.8 * wake * (1 + Math.cos(t))),
      0,
      sign * A * (0.45 + 0.3 * Math.sin(t)),
    ])
  const th = (separation * Math.PI) / 180
  const ring = lin(0, 2 * Math.PI, 40).map((a): Vec3 => [
    -A * Math.cos(th),
    A * Math.sin(th) * Math.cos(a),
    A * Math.sin(th) * Math.sin(a),
  ])
  const res = lin(-1, 5.5, 90).map((e) => 10 ** e)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const box = plotBox(
      g,
      { x: 52, y: 30, w: W - 72, h: H - 80 },
      [
        { x: res, y: res.map(sphereCd), color: C.orange, label: 'measured (fit)' },
        { x: res, y: res.map((r) => 24 / r), color: C.blue, label: 'Stokes 24/Re', dash: [4, 4] },
      ],
      {
        logx: true,
        logy: true,
        xr: [0.1, 3e5],
        yr: [0.3, 300],
        xlabel: 'Reynolds number',
        ylabel: 'drag coefficient',
      },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(box.X(Re), box.Y(Math.min(300, Math.max(0.3, Cd))), 6, 0, 7)
    g.fill()
  }

  return (
    <LabSplit
      title="Flow past a sphere"
      sub="streamlines: creeping flow, with a wake sketched as the Reynolds number grows"
      cam={{ dist: 9, az: -80, el: 14, target: [0.5, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`Re=${fmt(Re, Re < 10 ? 2 : 0)}\\qquad C_d=${fmt(Cd)}\\qquad C_d\\,(\\text{Stokes})=${fmt(24 / Re)}\\qquad F_D=C_d\\tfrac12\\rho U^2\\pi a^2`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="logRe"
            label="\log_{10}Re"
            name="Reynolds number"
            def="Reynolds number on the diameter, on a log scale: 0 means Re = 1 and 5 means Re = 100 000."
            min={-1}
            max={5.3}
            step={0.1}
          />
          <Note>
            The streamlines ahead are those of Stokes flow. The wake, the ring where the flow leaves the
            surface and its shift backwards in the drag crisis are a sketch of what experiments show.
          </Note>
        </>
      }
    >
      <Pt p={[0, 0, 0]} r={A} color="#c7d2ea" />
      {lines.map((line, i) => (
        <Path key={i} points={line} color="#4da3ff" />
      ))}
      {wake > 0.05 && (
        <>
          <Path points={ring} color="#ff5560" width={3} />
          <Path points={eddy(1)} color="#ffb347" width={2} />
          <Path points={eddy(-1)} color="#ffb347" width={2} />
        </>
      )}
      <Vector at={[-4.2, 0, 2.3]} v={[1.2, 0, 0]} color="#ffb347" th={0.04} />
      <Label position={[-3.6, 0, 2.7]}>U</Label>
      {wake > 0.05 && <Label position={[2.4, 0, -1.3]}>wake</Label>}
    </LabSplit>
  )
}

const g = 9.81
const FL = {
  water: { nu: 1e-6, rho: 1000 },
  air: { nu: 1.5e-5, rho: 1.2 },
  glycerin: { nu: 1.2e-3, rho: 1260 },
} as const
type Fl = keyof typeof FL
function FallingSphere() {
  const [fl, setFl] = useState<Fl>('water'),
    [d, setD] = useState(10),
    [rs, setRs] = useState(2700)
  const [run, setRun] = useState(() => !reducedMotion()),
    [, force] = useState(0)
  const st = useRef({ y: 0, v: 0, t: 0, h: [] as [number, number][] })
  const { nu, rho } = FL[fl]
  const dm = d / 1000,
    vt = terminal(dm, rs, rho, nu),
    Ret = (vt * dm) / nu
  const pr = useRef({ dm, rs, nu, rho })
  pr.current = { dm, rs, nu, rho }
  useRaf((dt) => {
    const s = st.current,
      p = pr.current,
      m = (p.rs * Math.PI * p.dm ** 3) / 6,
      ma = (0.5 * p.rho * (Math.PI * p.dm ** 3)) / 6 // added mass
    for (let i = 0; i < 20; i++) {
      const h = dt / 20,
        drag =
          0.5 * p.rho * Cd((Math.abs(s.v) * p.dm) / p.nu) * ((Math.PI * p.dm ** 2) / 4) * s.v * Math.abs(s.v)
      const a = (((p.rs - p.rho) * Math.PI * p.dm ** 3 * g) / 6 - drag) / (m + ma)
      s.v += a * h
      s.y += s.v * h
      s.t += h
    }
    s.h.push([s.t, s.v])
    if (s.h.length > 600) s.h.shift()
    if (s.y > 1e4 || s.t > 40) {
      s.y = 0
      s.v = 0
      s.t = 0
      s.h = []
    }
    force((n) => n + 1)
  }, run)
  const s = st.current
  const draw = (gx: CanvasRenderingContext2D, W: number, H: number) => {
    gx.fillStyle = C.bg
    gx.fillRect(0, 0, W, H)
    gx.fillStyle = fl === 'water' ? '#143a66' : fl === 'air' ? '#1a2540' : '#4a3a14'
    gx.fillRect(20, 10, W * 0.22, H - 20)
    const r = Math.max(4, Math.min(30, d * 1.1)),
      y = 30 + ((s.y * 6) % (H - 80))
    gx.fillStyle = '#c8cfe0'
    gx.beginPath()
    gx.arc(20 + W * 0.11, y, r, 0, 7)
    gx.fill()
    const ar = Math.min(1, vt > 0 ? s.v / vt : 0) * 70
    gx.strokeStyle = C.green
    gx.lineWidth = 3
    gx.beginPath()
    gx.moveTo(20 + W * 0.11, y + r)
    gx.lineTo(20 + W * 0.11, y + r + ar)
    gx.stroke()
    text(gx, `v = ${s.v.toFixed(3)} m/s`, 28, H - 18, C.text, 12)
    const Re = Array.from({ length: 80 }, (_, i) => 10 ** (-1 + (i * 6.4) / 79))
    const { X, Y } = plotBox(
      gx,
      { x: W * 0.36, y: 30, w: W * 0.33, h: H - 100 },
      [{ x: Re, y: Re.map(Cd), color: C.orange }],
      { logx: true, logy: true, xlabel: 'Reynolds number Re', ylabel: 'Cd', xr: [0.1, 3e5], yr: [0.3, 300] },
    )
    gx.fillStyle = '#fff'
    gx.beginPath()
    gx.arc(X(Math.max(0.1, Math.min(3e5, Ret))), Y(Math.max(0.3, Math.min(300, Cd(Ret)))), 6, 0, 7)
    gx.fill()
    plotBox(
      gx,
      { x: W * 0.77, y: 30, w: W * 0.2, h: H - 100 },
      [
        { x: s.h.map((q) => q[0]), y: s.h.map((q) => q[1]), color: C.blue },
        { x: [0, Math.max(1, s.t)], y: [vt, vt], color: C.green, dash: [4, 4] },
      ],
      { xlabel: 't [s]', ylabel: 'v [m/s]' },
    )
  }
  const reg = Ret < 1 ? 'Stokes (creeping)' : Ret < 1e3 ? 'transitional wake' : 'Newton (Cd ≈ 0.4)'
  return (
    <Lab2D
      title="Drag on a sphere: terminal velocity"
      sub="weight − buoyancy = drag, with Cd(Re)"
      draw={draw}
      readout={`v_t=${vt.toFixed(vt < 0.1 ? 4 : 2)}\\ \\text{m/s},\\ Re=${Ret.toExponential(1)},\\ C_d=${Cd(Ret).toFixed(2)}\\ (\\text{${reg}})\\qquad (\\rho_s-\\rho)\\tfrac{\\pi d^3}{6}g=\\tfrac12\\rho C_dA v_t^2`}
      controls={
        <>
          <div className="row" style={{ display: 'flex', gap: 6 }}>
            {(['water', 'air', 'glycerin'] as Fl[]).map((f) => (
              <Btn
                key={f}
                on={fl === f}
                onClick={() => {
                  setFl(f)
                  st.current = { y: 0, v: 0, t: 0, h: [] }
                }}
              >
                {f}
              </Btn>
            ))}
          </div>
          <Slider
            label="d"
            name="sphere diameter"
            def="Diameter of the falling sphere."
            value={d}
            min={0.1}
            max={50}
            step={0.1}
            unit=" mm"
            onChange={(x) => {
              setD(x)
              st.current = { y: 0, v: 0, t: 0, h: [] }
            }}
          />
          <Slider
            label="\rho_s"
            name="sphere density"
            def="Density of the sphere (steel 7800, glass 2500, water drop 1000, polystyrene 50)."
            value={rs}
            min={100}
            max={8000}
            step={50}
            unit=" kg/m³"
            onChange={(x) => {
              setRs(x)
              st.current = { y: 0, v: 0, t: 0, h: [] }
            }}
          />
          <Btn onClick={() => setRun(!run)}>{run ? '⏸ Pause' : '▶ Run'}</Btn>
          <Note>
            Small, slow spheres (Re&lt;1) follow Stokes: C<sub>d</sub>=24/Re and v<sub>t</sub> ∝ d². Large
            ones reach the Newton regime where C<sub>d</sub> is nearly constant and v<sub>t</sub> ∝ √d. The
            white dot moves along the C<sub>d</sub>–Re curve. (The real curve drops at Re ≈ 3×10⁵ — the drag
            crisis — beyond this correlation.)
          </Note>
        </>
      }
    />
  )
}

export default function L10Drag() {
  return (
    <>
      <SphereFlowLab />
      <FallingSphere />
    </>
  )
}
