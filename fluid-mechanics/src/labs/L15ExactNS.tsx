import { Note, Sl, Slider } from '@shared/components/Controls'
import { LabSplit, Lab2D } from '@shared/components/Lab'
import { C, plotBox, arrow, text } from '@shared/draw'
import { Label, Path, arcPoints } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { cssColor } from '@shared/three/math/color'
import { type Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { poiseuille, stokesFirst, couettePoiseuille } from '../lib/motion.ts'
import { Vector } from './Vector.tsx'

function PipeFlowLab() {
  const [v, set] = useVals({ R: 10, G: 200, mu: 0.1, t: 5 })
  const R = v.R / 1000
  const f = poiseuille(R, v.G, v.mu)
  const scale = 1.5 / 20 // picture units for one mm
  // The paraboloid keeps its shape; its length grows with the logarithm of the greatest speed
  const length = f.umax > 0 ? Math.max(0.3, Math.min(3.5, 1.6 + 1.2 * Math.log10(f.umax * 10))) : 0
  const long = (u: number) => (f.umax > 0 ? (u / f.umax) * length : 0)
  const rows: Vec3[][] = lin(0, 1, 12).map((s) =>
    lin(0, 2 * Math.PI, 40).map((a): Vec3 => {
      const r = s * v.R * scale
      return [long(f.u(s * R)), r * Math.cos(a), r * Math.sin(a)]
    }),
  )
  const ring = (x: number) => arcPoints(v.R * scale, 0, 2 * Math.PI).map(([p, q]): Vec3 => [x, p, q])
  const nu = v.mu / 1000 // water-like density
  const ys = lin(0, 0.05, 80)

  // Beside the pipe: Stokes' first problem in the same fluid
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 52, y: 30, w: W - 72, h: H - 80 },
      [1, 4, 16].map((k, i) => ({
        x: ys.map((y) => stokesFirst(y, k * v.t * 0.25, nu, 1)),
        y: ys.map((y) => y * 1000),
        color: [C.blue, C.green, C.orange][i],
        label: `t = ${fmt(k * v.t * 0.25, 1)} s`,
      })),
      {
        xr: [0, 1],
        yr: [0, 50],
        xlabel: 'plate suddenly moved: u/U',
        ylabel: 'distance from the plate [mm]',
      },
    )
  }

  return (
    <LabSplit
      title="Pipe flow and its velocity paraboloid"
      sub="left: steady flow in a pipe · right: the flow that a suddenly moved plate drags along"
      cam={{ dist: 8, az: -55, el: 16, target: [1, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`u_{max}=\\dfrac{GR^2}{4\\mu}=${fmt(f.umax, 3)}\\ \\text{m/s}\\quad \\bar u=\\tfrac12u_{max}\\quad Q=\\dfrac{\\pi GR^4}{8\\mu}=${fmt(f.Q * 1000, 4)}\\ \\text{L/s}\\quad \\tau_w=\\dfrac{GR}{2}=${fmt(f.wall)}\\ \\text{Pa}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="R"
            label="R"
            name="pipe radius"
            def="Inside radius of the pipe."
            min={2}
            max={20}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="G"
            label="G"
            name="pressure gradient"
            def="Fall of pressure per metre of pipe, −dp/dx."
            min={0}
            max={500}
            step={10}
            unit=" Pa/m"
          />
          <Sl
            v={v}
            set={set}
            k="mu"
            label="\mu"
            name="viscosity"
            def="Dynamic viscosity of the fluid."
            min={0.01}
            max={0.5}
            step={0.01}
            unit=" Pa·s"
          />
          <Sl
            v={v}
            set={set}
            k="t"
            label="t"
            name="time scale"
            def="Sets the three times shown for the suddenly moved plate. The disturbed layer grows as the square root of time."
            min={1}
            max={20}
            step={1}
            unit=" s"
          />
          <Note>
            The surface is the velocity profile. Its length grows with the logarithm of the greatest speed, so
            that slow and fast flows both show. The formulas hold for laminar flow only.
          </Note>
        </>
      }
    >
      <GridSurface rows={rows} color={(j) => cssColor(1 - j / 12)} opacity={0.9} />
      <Path points={ring(0)} width={3} />
      <Path points={ring(3.6)} />
      {[0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2
        const p = [v.R * scale * Math.cos(a), v.R * scale * Math.sin(a)]
        return (
          <Path
            key={k}
            points={[
              [-0.5, p[0], p[1]],
              [3.6, p[0], p[1]],
            ]}
            color="#8fa3c7"
          />
        )
      })}
      <Vector at={[0, 0, 0]} v={[length, 0, 0]} color="#ffb347" />
      <Label position={[length + 0.4, 0, 0]}>u_max</Label>
      <Label position={[0, 0, v.R * scale + 0.3]}>pipe wall</Label>
    </LabSplit>
  )
}

function PlaneLab() {
  const [v, set] = useVals({ h: 5, U: 0.5, G: 0, mu: 0.1 }) // h mm, U m/s, G = -dp/dx [Pa/m]
  const h = v.h / 1000
  const { u, tau, q: Q } = couettePoiseuille(h, v.U, v.G, v.mu)
  const P = (v.G * h * h) / (2 * v.mu * Math.max(v.U, 1e-9))
  const ys = Array.from({ length: 61 }, (_, i) => (i / 60) * h),
    us = ys.map(u)
  const draw = (g: CanvasRenderingContext2D, w: number, hh: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, hh)
    const x0 = 30,
      x1 = w * 0.55,
      top = 60,
      bot = hh - 60,
      H = bot - top
    g.fillStyle = '#556'
    g.fillRect(x0, bot, x1 - x0, 8)
    g.fillRect(x0, top - 8, x1 - x0, 8)
    text(
      g,
      v.U > 0 ? `upper plate moves at U = ${v.U.toFixed(2)} m/s →` : 'upper plate fixed',
      x0,
      top - 16,
      C.text,
      12,
    )
    const um = Math.max(1e-6, ...us.map(Math.abs)),
      s = ((x1 - x0) * 0.4) / um
    g.strokeStyle = C.blue
    g.lineWidth = 2.5
    g.beginPath()
    ys.forEach((y, i) => {
      const X = x0 + 20 + us[i] * s,
        Y = bot - (y / h) * H
      i ? g.lineTo(X, Y) : g.moveTo(X, Y)
    })
    g.stroke()
    for (let k = 0; k <= 10; k++) {
      const y = (k / 10) * h,
        Y = bot - (y / h) * H
      if (Math.abs(u(y)) > 1e-6) arrow(g, x0 + 20, Y, x0 + 20 + u(y) * s, Y, C.cyan, 1.5, 6)
    }
    plotBox(
      g,
      { x: w * 0.62, y: 30, w: w * 0.34, h: hh - 90 },
      [{ x: ys.map(tau), y: ys.map((y) => y * 1000), color: C.orange, label: 'shear stress τ(y) [Pa]' }],
      { xlabel: 'τ [Pa]', ylabel: 'y [mm]' },
    )
  }
  return (
    <Lab2D
      title="Exact solution of Navier–Stokes: Couette–Poiseuille flow"
      sub="u = U y/h + (G/2μ) y (h − y), G = −dp/dx"
      draw={draw}
      readout={`Q'=\\frac{Uh}{2}+\\frac{Gh^3}{12\\mu}=${fmt(Q * 1e4, 3)}\\times10^{-4}\\ \\text{m}^2/\\text{s}\\quad \\bar u=${fmt(Q / h, 3)}\\ \\text{m/s}\\quad u_{max}=${fmt(Math.max(...us), 3)}\\quad P=\\frac{Gh^2}{2\\mu U}=${fmt(P, 2)}${P < -1 ? '\\ (\\text{backflow})' : ''}`}
      controls={
        <>
          <Slider
            label="h"
            name="gap"
            def="Distance between the plates."
            value={v.h}
            min={1}
            max={20}
            step={0.5}
            unit=" mm"
            onChange={(x) => set('h', x)}
          />
          <Slider
            label="U"
            name="plate speed"
            def="Speed of the upper plate (0 = pure Poiseuille)."
            value={v.U}
            min={0}
            max={2}
            step={0.05}
            unit=" m/s"
            onChange={(x) => set('U', x)}
          />
          <Slider
            label="G"
            name="pressure drop gradient"
            def="−dp/dx, positive when pressure falls in the flow direction. Negative values oppose the plate."
            value={v.G}
            min={-400}
            max={400}
            step={10}
            unit=" Pa/m"
            onChange={(x) => set('G', x)}
          />
          <Slider
            label="\mu"
            name="viscosity"
            def="Dynamic viscosity of the fluid."
            value={v.mu}
            min={0.001}
            max={0.5}
            step={0.001}
            unit=" Pa·s"
            onChange={(x) => set('mu', x)}
          />
          <Note>
            U alone gives the linear Couette profile; G alone gives the parabolic plane-Poiseuille profile;
            together they superpose (the equation is linear). Make G strongly negative with a moving plate and
            the profile shows backflow near the lower wall.
          </Note>
        </>
      }
    />
  )
}

export default function L15ExactNS() {
  return (
    <>
      <PipeFlowLab />
      <PlaneLab />
    </>
  )
}
