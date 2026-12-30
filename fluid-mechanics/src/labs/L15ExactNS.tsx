import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'
import { couettePoiseuille } from '../lib/motion.ts'
import { PipeFlowLab } from './PipeFlowLab.tsx'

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
