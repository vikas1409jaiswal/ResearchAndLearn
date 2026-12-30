import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Label, Path, arcPoints } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { cssColor } from '@shared/three/math/color'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { poiseuille, stokesFirst } from '../lib/motion.ts'
import { Vector } from './Vector.tsx'

export function PipeFlowLab() {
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
