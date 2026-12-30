import { useMemo, useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, plotBox, text } from '@shared/draw'

/** Blasius: f''' + ½ f f'' = 0, f(0)=f'(0)=0, f''(0)=0.33206. Returns tables η → f'(η). */
const BL = (() => {
  const h = 0.01,
    eta: number[] = [],
    fp: number[] = []
  let y = [0, 0, 0.33206]
  const F = (s: number[]) => [s[1], s[2], -0.5 * s[0] * s[2]]
  for (let i = 0; i <= 800; i++) {
    eta.push(i * h)
    fp.push(y[1])
    const k1 = F(y),
      k2 = F(y.map((v, j) => v + (h / 2) * k1[j])),
      k3 = F(y.map((v, j) => v + (h / 2) * k2[j])),
      k4 = F(y.map((v, j) => v + h * k3[j]))
    y = y.map((v, j) => v + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]))
  }
  return { eta, fp }
})()
const FLUIDS = {
  air: { nu: 1.5e-5, rho: 1.2, name: 'air' },
  water: { nu: 1e-6, rho: 1000, name: 'water' },
  oil: { nu: 1e-4, rho: 880, name: 'light oil' },
} as const
type Fl = keyof typeof FLUIDS
const REC = 5e5
const g3 = (x: number, d = 3) => (x >= 1e4 || (x < 0.01 && x > 0) ? x.toExponential(2) : x.toFixed(d))

export default function L09BoundaryLayer() {
  const [fl, setFl] = useState<Fl>('air'),
    [U, setU] = useState(10),
    [L, setL] = useState(2),
    [xf, setXf] = useState(0.7)
  const { nu, rho } = FLUIDS[fl]
  const xcr = (REC * nu) / U,
    ReL = (U * L) / nu,
    x = xf * L,
    Rex = (U * x) / nu
  const lam = Rex < REC
  const dl = (xx: number) =>
    xx <= xcr ? (4.91 * xx) / Math.sqrt((U * xx) / nu) : (0.37 * xx) / ((U * xx) / nu) ** 0.2 // turbulent beyond xcr (abrupt)
  const Cf = ReL < REC ? 1.328 / Math.sqrt(ReL) : 0.074 / ReL ** 0.2 - 1742 / ReL
  const D = 0.5 * rho * U * U * L * Cf
  const prof = useMemo(() => {
    if (lam) return { eta: BL.eta.map((e) => e / 4.91), u: BL.fp }
    const e = Array.from({ length: 101 }, (_, i) => i / 100)
    return { eta: e, u: e.map((v) => v ** (1 / 7)) }
  }, [lam])
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const px = 40,
      pw = W * 0.58 - px,
      base = H * 0.72,
      sx = pw / L
    const dmax = dl(L),
      sy = Math.min((H * 0.5) / Math.max(dmax, 1e-9), sx * 40) // exaggerated vertical scale
    g.strokeStyle = C.axis
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(px, base)
    g.lineTo(px + pw, base)
    g.stroke()
    // boundary layer thickness curve
    g.strokeStyle = C.orange
    g.lineWidth = 2
    g.beginPath()
    for (let i = 0; i <= 200; i++) {
      const xx = (i / 200) * L,
        X = px + xx * sx,
        Y = base - dl(Math.max(xx, 1e-6)) * sy
      if (xx > xcr && (i === 0 || ((i - 1) / 200) * L <= xcr)) {
        g.stroke()
        g.beginPath()
      }
      i ? g.lineTo(X, Y) : g.moveTo(X, Y)
    }
    g.stroke()
    if (xcr < L) {
      g.setLineDash([4, 4])
      g.strokeStyle = C.red
      g.beginPath()
      g.moveTo(px + xcr * sx, base + 6)
      g.lineTo(px + xcr * sx, base - H * 0.5)
      g.stroke()
      g.setLineDash([])
      text(g, 'transition Re=5×10⁵', px + xcr * sx + 4, base + 22, C.red, 11)
    }
    for (let k = 0; k <= 6; k++)
      arrow(g, px - 36, base - 18 - k * (H * 0.09), px - 6, base - 18 - k * (H * 0.09), C.cyan, 1.5, 6)
    // velocity profile at x
    const X0 = px + x * sx,
      dd = dl(x) * sy
    g.strokeStyle = C.green
    g.lineWidth = 2
    g.beginPath()
    prof.eta.forEach((e, i) => {
      const Y = base - e * dd,
        X = X0 + prof.u[i] * 55
      i ? g.lineTo(X, Y) : g.moveTo(X, Y)
    })
    g.stroke()
    for (let k = 1; k <= 5; k++) {
      const e = k / 5.5,
        i = prof.eta.findIndex((v) => v >= e)
      if (i > 0)
        arrow(g, X0, base - prof.eta[i] * dd, X0 + prof.u[i] * 55, base - prof.eta[i] * dd, C.green, 1, 5)
    }
    text(g, `δ(x) at probe = ${g3(dl(x) * 1000, 2)} mm (vertical scale exaggerated)`, px, 24, C.text, 12)
    text(g, lam ? 'laminar (Blasius)' : 'turbulent (1/7 power law)', px, 44, lam ? C.green : C.red, 13)
    plotBox(
      g,
      { x: W * 0.66, y: 40, w: W * 0.31, h: H - 110 },
      [
        { x: prof.u, y: prof.eta, color: lam ? C.green : C.red },
        { x: BL.fp, y: BL.eta.map((e) => e / 4.91), color: C.grid, dash: [4, 4] },
        {
          x: BL.eta.map((_, i) => (i / 100) ** (1 / 7)),
          y: BL.eta.map((_, i) => i / 100),
          color: C.grid,
          dash: [4, 4],
        },
      ],
      { xlabel: 'u / U', ylabel: 'y / δ', xr: [0, 1], yr: [0, 1.2] },
    )
  }
  return (
    <Lab2D
      title="Flat-plate boundary layer: laminar → turbulent"
      sub="Blasius solution, δ(x), skin friction, drag"
      draw={draw}
      readout={`Re_x=${g3(Rex, 0)}\\ \\text{at probe}\\qquad \\delta=${g3(dl(x) * 1000, 2)}\\ \\text{mm}\\qquad Re_L=${g3(ReL, 0)},\\ \\bar C_f=${g3(Cf, 4)},\\ D'=\\tfrac12\\rho U^2L\\bar C_f=${g3(D, 3)}\\ \\text{N/m}\\qquad x_{cr}=${xcr < L ? g3(xcr, 3) + '\\ \\text{m}' : '>L'}`}
      controls={
        <>
          <Choice
            label="Fluid"
            value={fl}
            options={[
              ['air', 'air'],
              ['water', 'water'],
              ['oil', 'light oil'],
            ]}
            onChange={setFl}
          />
          <Slider
            label="U"
            name="free-stream speed"
            def="Speed of the undisturbed stream. Higher U makes the boundary layer thinner but brings transition forward."
            value={U}
            min={0.1}
            max={30}
            step={0.1}
            unit=" m/s"
            onChange={setU}
          />
          <Slider
            label="L"
            name="plate length"
            def="Length of the plate in the flow direction."
            value={L}
            min={0.2}
            max={5}
            step={0.1}
            unit=" m"
            onChange={setL}
          />
          <Slider
            label="x/L"
            name="probe position"
            def="Where along the plate the velocity profile is drawn (right-hand plot)."
            value={xf}
            min={0.05}
            max={1}
            step={0.01}
            unit=""
            onChange={setXf}
          />
          <Note>
            Laminar: δ ∝ √x (grows slowly), C<sub>f</sub> ∝ Re<sup>−1/2</sup>. After transition (Re
            <sub>x</sub> ≈ 5×10⁵) the layer thickens as x<sup>0.8</sup>, the profile becomes fuller (grey
            dashed = the other regime) and wall shear jumps. Try water at 10 m/s: transition occurs only 5 cm
            from the leading edge.
          </Note>
        </>
      }
    />
  )
}
