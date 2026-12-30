import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, plotBox, text } from '@shared/draw'

const FL = {
  water: ['Water (20 °C)', 1000, 1.0e-3],
  oil: ['Light oil', 880, 30e-3],
  air: ['Air', 1.2, 1.8e-5],
} as const
type F = keyof typeof FL
/** Darcy friction factor: 64/Re (laminar) or Colebrook-White by fixed-point iteration. */
export function friction(Re: number, rr: number): number {
  if (Re < 2300) return 64 / Re
  let f = 0.02
  for (let i = 0; i < 40; i++) f = 1 / (-2 * Math.log10(rr / 3.7 + 2.51 / (Re * Math.sqrt(f)))) ** 2
  return f
}
export default function L07Pipe() {
  const [fl, setFl] = useState<F>('water')
  const [D, setD] = useState(50)
  const [Q, setQ] = useState(2)
  const [L, setL] = useState(100)
  const [eps, setEps] = useState(0.05)
  const [, rho, mu] = FL[fl]
  const Dm = D / 1000,
    A = (Math.PI * Dm * Dm) / 4,
    v = Q / 1000 / A
  const Re = (rho * v * Dm) / mu
  const rr = eps / D
  const f = friction(Math.max(Re, 1), rr)
  const hf = (f * (L / Dm) * v * v) / (2 * 9.81),
    dp = rho * 9.81 * hf
  const regime = Re < 2300 ? 'laminar' : Re < 4000 ? 'transitional' : 'turbulent'
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    // velocity profile
    const px = 30,
      pw = W * 0.28,
      cy = H * 0.5,
      half = H * 0.3
    g.fillStyle = '#1d4e89'
    g.fillRect(px, cy - half, pw, 2 * half)
    g.strokeStyle = '#8fa3c7'
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(px, cy - half)
    g.lineTo(px + pw, cy - half)
    g.moveTo(px, cy + half)
    g.lineTo(px + pw, cy + half)
    g.stroke()
    const lam = Re < 2300,
      vmax = lam ? 2 * v : v * (1 + 1.43 * Math.sqrt(f)) // turbulent: centre-line ≈ v(1+1.43√f)
    for (let i = -8; i <= 8; i++) {
      const y = i / 8,
        u = lam ? vmax * (1 - y * y) : vmax * Math.pow(1 - Math.abs(y), 1 / 7)
      arrow(g, px + 4, cy + y * half, px + 4 + (u / (2.2 * v)) * (pw - 20), cy + y * half, C.orange, 2, 6)
    }
    text(
      g,
      lam ? 'parabolic profile u_max = 2v' : 'flat turbulent profile (~1/7 power law)',
      px,
      cy + half + 24,
      C.orange,
    )
    text(g, `Re = ${Re.toFixed(0)}  (${regime})`, px, cy - half - 12, C.text, 14)
    // Moody diagram
    const Res: number[] = [],
      lam_: number[] = []
    for (let k = 0; k <= 60; k++) {
      const r = 10 ** (2.7 + (k / 60) * 5.3)
      Res.push(r)
      lam_.push(friction(r, 0))
    }
    const curves = [0, 1e-5, 1e-3, 1e-2, 5e-2].map((e, i) => {
      const x: number[] = [],
        y: number[] = []
      for (let k = 0; k <= 50; k++) {
        const r = 10 ** (3.4 + (k / 50) * 4.6)
        x.push(r)
        y.push(friction(r, e))
      }
      return {
        x,
        y,
        color: ['#7fe0ff', C.green, C.blue, C.purple, C.red][i],
        label: e === 0 ? 'smooth' : `ε/D=${e}`,
      }
    })
    const lamC = {
      x: Res.filter((r) => r < 2300),
      y: lam_.filter((_, i) => Res[i] < 2300),
      color: C.yellow,
      label: '64/Re',
    }
    const { X, Y } = plotBox(g, { x: W * 0.42, y: 30, w: W * 0.54, h: H - 90 }, [lamC, ...curves], {
      logx: true,
      logy: true,
      xr: [500, 1e8],
      yr: [0.007, 0.15],
      xlabel: 'Reynolds number',
      ylabel: 'friction factor f',
    })
    g.fillStyle = '#fff'
    g.strokeStyle = '#000'
    g.beginPath()
    g.arc(X(Math.min(Math.max(Re, 500), 1e8)), Y(f), 6, 0, 7)
    g.fill()
    g.stroke()
  }
  return (
    <Lab2D
      title="Pipe flow — laminar vs turbulent, Moody diagram"
      sub="head loss from the Darcy–Weisbach equation"
      draw={draw}
      readout={`v=${v.toFixed(2)}\\ \\text{m/s}\\quad Re=\\dfrac{\\rho vD}{\\mu}=${Re.toFixed(0)}\\quad f=${f.toFixed(4)}\\quad h_f=f\\dfrac{L}{D}\\dfrac{v^2}{2g}=${hf.toFixed(2)}\\ \\text{m}\\quad \\Delta p=${(dp / 1000).toFixed(1)}\\ \\text{kPa}`}
      controls={
        <>
          <Choice
            label="Fluid"
            value={fl}
            options={Object.entries(FL).map(([k, v]) => [k as F, v[0]] as [F, string])}
            onChange={setFl}
          />
          <Slider
            label="D"
            value={D}
            min={10}
            max={200}
            unit=" mm"
            name="pipe diameter"
            def="Inside diameter of the pipe. Head loss varies roughly as D⁻⁵ at fixed flow rate."
            onChange={setD}
          />
          <Slider
            label="Q"
            value={Q}
            min={0.05}
            max={30}
            step={0.05}
            unit=" L/s"
            name="flow rate"
            def="Volume flow rate through the pipe."
            onChange={setQ}
          />
          <Slider
            label="L"
            value={L}
            min={5}
            max={500}
            unit=" m"
            name="pipe length"
            def="Length of the straight pipe."
            onChange={setL}
          />
          <Slider
            label="\varepsilon"
            value={eps}
            min={0}
            max={1}
            step={0.005}
            unit=" mm"
            name="roughness"
            def="Average height of wall roughness (commercial steel ≈ 0.045 mm). It only matters in turbulent flow."
            onChange={setEps}
          />
          <Note>
            Laminar (Re &lt; 2300): f = 64/Re, so loss ∝ v and roughness doesn't matter. Turbulent: f depends
            on Re and ε/D (Colebrook). Try oil at 0.3 L/s to see laminar flow, then increase Q across the
            transition.
          </Note>
        </>
      }
    />
  )
}
