import { useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { AxisFrame } from '@shared/three/parts/AxisFrame'
import { Box, Label, Path } from '@shared/three/parts/basic'
import { Particles } from '@shared/three/parts/Particles'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin } from '@shared/vals'
import { couette } from '../lib/statics.ts'
import { Vector } from './Vector.tsx'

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
  const [h, setH] = useState(10)
  const [mu, setMu] = useState<number | null>(null)
  const clock = useClock(20)
  const m = (mu ?? FLUIDS[f][1]) / 1000 // Pa·s
  const { tau, u } = couette(m, U, h / 1000)
  const gap = 0.4 + h / 12 // drawn height of the gap
  // Markers in five layers, carried along at the speed of their layer
  const dots: Vec3[] = []
  for (let k = 1; k <= 5; k++)
    for (let i = 0; i < 9; i++) {
      const x = ((i * 0.5 + (clock.t * U * k) / 6) % 4.5) - 2.25
      dots.push([x, -0.7, (gap * k) / 6])
    }
  const profile: Vec3[] = [0, 1].map((s) => [-2.2 + s * U * 0.5, 0, s * gap])

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const ys = lin(0, h, 20)
    plotBox(
      g,
      { x: 52, y: 24, w: W - 72, h: H - 74 },
      [{ x: ys.map((y) => u(y / 1000)), y: ys, color: C.blue, label: 'u(y)' }],
      { xr: [0, 5], yr: [0, h], xlabel: 'velocity u [m/s]', ylabel: 'height y [mm]' },
    )
  }

  return (
    <LabSplit
      title="Couette flow between two plates"
      sub="no-slip: the fluid sticks to both plates"
      cam={{ dist: 8, az: -75, el: 16, target: [0, 0, 0.8] }}
      draw={draw}
      readout={`\\mu=${(m * 1000).toPrecision(3)}\\ \\text{mPa·s}\\qquad \\tau=\\mu\\frac{U}{h}=${fmt(tau, 2)}\\ \\text{Pa}\\qquad F=\\tau A=${fmt(tau, 2)}\\ \\text{N on 1 m}^2\\ \\text{of plate}`}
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
            name="plate speed"
            def="Speed of the moving upper plate. The lower plate is fixed."
            value={U}
            min={0.2}
            max={5}
            step={0.1}
            unit=" m/s"
            onChange={setU}
          />
          <Slider
            label="h"
            name="gap"
            def="Distance between the plates. A thinner gap gives a steeper velocity gradient."
            value={h}
            min={1}
            max={20}
            step={0.5}
            unit=" mm"
            onChange={setH}
          />
          <Slider
            label="\log_{10}\mu"
            name="viscosity"
            def="Dynamic viscosity on a log scale: log₁₀ of the value in mPa·s. Water is about 0, honey about 4."
            value={Math.round(Math.log10(m * 1000) * 100) / 100}
            min={-2}
            max={3.3}
            step={0.05}
            unit=""
            onChange={(v) => setMu(10 ** v)}
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Note>
            The markers in each layer move at that layer's speed. The force needed to drag the top plate is
            the shear stress times its area.
          </Note>
        </>
      }
    >
      <Box size={[4.6, 2, 0.12]} position={[0, 0, -0.06]} color="#8fa3c7" />
      <Box size={[4.6, 2, 0.12]} position={[0, 0, gap + 0.06]} color="#c7d2ea" opacity={0.5} />
      <Particles points={dots} r={0.05} color="#7fe0ff" />
      {lin(1, 6, 5).map((k) => (
        <Vector key={k} at={[-2.2, 0, (gap * k) / 6]} v={[(U * 0.5 * k) / 6, 0, 0]} color="#5b8cff" />
      ))}
      <Path points={profile} color="#ff5560" width={3} />
      <Vector at={[0, 0, gap + 0.3]} v={[U * 0.4, 0, 0]} color="#ffb347" th={0.04} />
      <Label position={[0, 0, gap + 0.65]}>moving plate</Label>
      <Label position={[0, 0, -0.4]}>fixed plate</Label>
      <AxisFrame from={[-2.3, 1.1, 0]} to={[2.3, 1.1, 2.2]} names={['x (flow)', '', 'y (across)']} />
    </LabSplit>
  )
}
