import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, text } from '@shared/draw'

const FLUIDS = {
  water: ['Water (20 °C)', 1.0],
  air: ['Air (20 °C)', 0.018],
  oil: ['SAE 30 oil', 290],
  glycerin: ['Glycerin', 1400],
} as const
type F = keyof typeof FLUIDS

export default function L01Viscosity() {
  const [f, setF] = useState<F>('oil')
  const [U, setU] = useState(2)
  const [h, setH] = useState(6)
  const [mu, setMu] = useState<number | null>(null)
  const m = (mu ?? FLUIDS[f][1]) / 1000 // Pa·s
  const tau = (m * U) / (h / 1000)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const L = 90,
      R = W - 90,
      top = H / 2 - 90,
      bot = H / 2 + 90 // gap drawn at a fixed size
    g.fillStyle = '#1b2740'
    g.fillRect(L, top, R - L, bot - top)
    // moving plate (top) and fixed plate (bottom)
    g.fillStyle = '#8fa3c7'
    g.fillRect(L - 20, top - 16, R - L + 40, 16)
    g.fillRect(L - 20, bot, R - L + 40, 16)
    arrow(g, W / 2 - 40, top - 30, W / 2 + 20 + U * 12, top - 30, C.orange, 3)
    text(g, `U = ${U.toFixed(1)} m/s`, W / 2 + 28 + U * 12, top - 26, C.orange, 13)
    text(g, 'fixed plate', L, bot + 34, C.axis)
    // velocity profile arrows + animated particles (no-slip: u = U y/h)
    for (let i = 0; i <= 8; i++) {
      const y = bot - (i / 8) * (bot - top),
        u = (i / 8) * U
      if (u > 0.02) arrow(g, L + 10, y, L + 10 + u * 16, y, C.blue, 2, 6)
    }
    for (let k = 0; k < 40; k++) {
      const fy = (k * 0.6180339) % 1,
        y = bot - fy * (bot - top),
        u = fy * U
      const x = ((((k * 53) % 100) / 100) * (R - L) + u * t * 18) % (R - L)
      g.fillStyle = C.cyan
      g.beginPath()
      g.arc(L + x, y, 2.5, 0, 6.3)
      g.fill()
    }
    g.strokeStyle = C.red
    g.setLineDash([5, 4])
    g.beginPath()
    g.moveTo(L + 10, bot)
    g.lineTo(L + 10 + U * 16, top)
    g.stroke()
    g.setLineDash([])
    text(g, 'linear velocity profile  u(y) = U·y/h', L + 14, bot - 6, C.red)
    text(g, `h = ${h} mm  (drawn enlarged)`, R - 6, (top + bot) / 2, C.axis, 12, 'right')
  }
  return (
    <Lab2D
      title="Couette flow — viscosity & shear stress"
      sub="no-slip: fluid sticks to both plates"
      animate
      draw={draw}
      readout={`\\mu=${(m * 1000).toPrecision(3)}\\ \\text{mPa·s}\\qquad \\tau=\\mu\\frac{U}{h}=${tau.toPrecision(3)}\\ \\text{Pa}\\qquad F=\\tau A=${tau.toPrecision(3)}\\ \\text{N per m}^2\\ \\text{of plate}`}
      controls={
        <>
          <Choice
            label="Fluid"
            value={f}
            options={Object.entries(FLUIDS).map(([k, v]) => [k as F, v[0]] as [F, string])}
            onChange={(k) => {
              setF(k)
              setMu(null)
            }}
          />
          <Slider
            label="U"
            value={U}
            min={0.2}
            max={5}
            step={0.1}
            unit=" m/s"
            name="plate speed"
            def="Speed of the moving upper plate. The lower plate is fixed."
            onChange={setU}
          />
          <Slider
            label="h"
            value={h}
            min={1}
            max={20}
            step={0.5}
            unit=" mm"
            name="gap"
            def="Distance between the plates. A thinner gap gives a steeper velocity gradient."
            onChange={setH}
          />
          <Slider
            label="\mu"
            value={Math.round(Math.log10(m * 1000) * 100) / 100}
            min={-2}
            max={3.3}
            step={0.05}
            unit=" (log₁₀ mPa·s)"
            name="viscosity"
            def="Dynamic viscosity (log scale). Water ≈ 1 mPa·s, honey ≈ 10 000 mPa·s."
            onChange={(v) => setMu(10 ** v)}
          />
          <Note>
            Newton's law of viscosity: shear stress is proportional to the velocity gradient, τ = μ du/dy. For
            a linear (Couette) profile du/dy = U/h.
          </Note>
        </>
      }
    />
  )
}
