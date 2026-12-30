import { useRef, useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { reducedMotion } from '@shared/three/useClock'
import { useRaf } from '@shared/vals'

const g = 9.81
/** Drag coefficient of a smooth sphere (Clift–Gauvin), valid for Re up to ~3×10⁵. */
const Cd = (Re: number) =>
  Re < 1e-6 ? 1e6 : (24 / Re) * (1 + 0.15 * Re ** 0.687) + 0.42 / (1 + 42500 / Re ** 1.16)
const FL = {
  water: { nu: 1e-6, rho: 1000 },
  air: { nu: 1.5e-5, rho: 1.2 },
  glycerin: { nu: 1.2e-3, rho: 1260 },
} as const
type Fl = keyof typeof FL
function terminal(d: number, rs: number, fl: Fl) {
  const { nu, rho } = FL[fl]
  let lo = 1e-6,
    hi = 400
  const net = (v: number) =>
    ((rs - rho) * Math.PI * d ** 3 * g) / 6 - 0.5 * rho * Cd((v * d) / nu) * ((Math.PI * d * d) / 4) * v * v
  for (let i = 0; i < 80; i++) {
    const m = Math.sqrt(lo * hi)
    net(m) > 0 ? (lo = m) : (hi = m)
  }
  return lo
}
export default function L10Drag() {
  const [fl, setFl] = useState<Fl>('water'),
    [d, setD] = useState(10),
    [rs, setRs] = useState(2700)
  const [run, setRun] = useState(() => !reducedMotion()),
    [, force] = useState(0)
  const st = useRef({ y: 0, v: 0, t: 0, h: [] as [number, number][] })
  const { nu, rho } = FL[fl]
  const dm = d / 1000,
    vt = terminal(dm, rs, fl),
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
