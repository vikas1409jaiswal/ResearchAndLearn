import { useState } from 'react'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Box, Label, Path } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { blasius, boundaryLayer, plateCf, RE_TRANSITION } from '../lib/viscous.ts'
import { Vector } from './Vector.tsx'

const FLUIDS = {
  air: { nu: 1.5e-5, rho: 1.2 },
  water: { nu: 1e-6, rho: 1000 },
  oil: { nu: 1e-4, rho: 880 },
} as const
type Fl = keyof typeof FLUIDS

export default function L09BoundaryLayer() {
  const [fl, setFl] = useState<Fl>('air')
  const [v, set] = useVals({ U: 5, L: 2, x: 0.7 })
  const { nu, rho } = FLUIDS[fl]
  const bl = boundaryLayer(v.U, nu)
  const probe = v.x * v.L
  const Rex = (v.U * probe) / nu,
    ReL = (v.U * v.L) / nu
  const lam = bl.laminar(probe)
  const Cf = plateCf(ReL)
  const D = 0.5 * rho * v.U * v.U * v.L * Cf
  // The plate is 5 units long; heights are drawn so that the thickest layer is 1.6 units
  const X = (x: number) => (x / v.L) * 5 - 2.5
  const zScale = 1.6 / Math.max(bl.delta(v.L), bl.delta(Math.min(bl.xcr, v.L)), 1e-9)
  const xs = lin(0, v.L, 60)
  const sheet: Vec3[][] = [-1, 1].map((y) => xs.map((x): Vec3 => [X(x), y, bl.delta(x) * zScale]))
  const profiles = [0.15, 0.4, v.x, 1].map((share) => {
    const x = share * v.L,
      d = bl.delta(x),
      isLam = bl.laminar(x)
    return lin(0, 1.25, 10).map((h) => ({
      at: [X(x), -1.05, h * d * zScale] as Vec3,
      u: bl.profile(h, isLam),
    }))
  })

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const eta = lin(0, 1.2, 60)
    plotBox(
      g,
      { x: 52, y: 36, w: W - 72, h: H - 90 },
      [
        { x: blasius.fp, y: blasius.eta.map((e) => e / 4.91), color: C.grid, dash: [4, 4] },
        { x: eta.map((s) => bl.profile(s, lam)), y: eta, color: lam ? C.green : C.red },
      ],
      { xlabel: 'u / U at the probe', ylabel: 'y / δ', xr: [0, 1], yr: [0, 1.2] },
    )
    text(g, lam ? 'laminar (Blasius)' : 'turbulent (1/7 power law)', 60, 22, lam ? C.green : C.red, 13)
  }

  return (
    <LabSplit
      title="A boundary layer growing on a flat plate"
      sub="the sheet is the edge of the layer, drawn much taller than it is"
      cam={{ dist: 9, az: -72, el: 18, target: [0, 0, 0.6] }}
      grid={false}
      draw={draw}
      readout={`Re_x=${fmt(Rex, 0)}\\quad \\delta=${fmt(bl.delta(probe) * 1000, 1)}\\ \\text{mm}\\quad \\bar C_f=${fmt(Cf, 4)}\\quad D'=\\tfrac12\\rho U^2L\\bar C_f=${fmt(D)}\\ \\text{N per m width}\\quad x_{cr}=${bl.xcr < v.L ? `${fmt(bl.xcr)}\\ \\text{m}` : '>L'}`}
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
          <Sl
            v={v}
            set={set}
            k="U"
            label="U"
            name="free-stream speed"
            def="Speed of the stream far from the plate."
            min={0.5}
            max={30}
            step={0.5}
            unit=" m/s"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label="L"
            name="plate length"
            def="Length of the plate along the flow."
            min={0.2}
            max={5}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="x"
            label="x/L"
            name="probe position"
            def="Where the profile in the plot is taken, as a share of the length."
            min={0.05}
            max={1}
            step={0.05}
          />
          <Note>
            The change to turbulence is drawn as a jump at Re = {RE_TRANSITION.toExponential(0)}. In a real
            flow it takes some length and depends on how disturbed the stream is.
          </Note>
        </>
      }
    >
      <Box size={[5, 2.2, 0.08]} position={[0, 0, -0.04]} color="#8fa3c7" />
      <GridSurface
        rows={sheet}
        color={(_, i) => (bl.laminar(xs[i]) ? '#3ddc84' : '#ff5560')}
        opacity={0.35}
      />
      {profiles.map((arrows, k) => (
        <group key={k}>
          {arrows.map((a, i) => (
            <Vector
              key={i}
              at={a.at}
              v={[a.u * 0.7, 0, 0]}
              color={k === 2 ? '#ffb347' : '#7fe0ff'}
              th={0.012}
            />
          ))}
          <Path points={arrows.map((a): Vec3 => [a.at[0] + a.u * 0.7, a.at[1], a.at[2]])} width={2} />
        </group>
      ))}
      <Vector at={[-3.8, 0, 1]} v={[0.9, 0, 0]} color="#ffb347" th={0.04} />
      <Label position={[-3.6, 0, 1.3]}>U</Label>
      <Label position={[-2.5, 0, -0.35]}>leading edge</Label>
      <Label position={[2.5, 1, bl.delta(v.L) * zScale + 0.3]}>edge of layer δ(x)</Label>
    </LabSplit>
  )
}
